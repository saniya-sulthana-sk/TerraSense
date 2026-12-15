from __future__ import annotations

import base64
from io import BytesIO
from pathlib import Path

import numpy as np
import torch
from matplotlib import colormaps
from PIL import Image

from ..predictor import (
    model,
    transform,
    DEVICE,
    CLASS_NAMES,
)


class GradCAM:
    """
    Grad-CAM implementation for the existing ResNet18 soil classifier.
    """

    def __init__(self):
        self.activations = None
        self.gradients = None

        # Last convolutional block of ResNet18
        self.target_layer = model.layer4[-1]

        self.forward_handle = self.target_layer.register_forward_hook(
            self._save_activation
        )

        self.backward_handle = self.target_layer.register_full_backward_hook(
            self._save_gradient
        )

    def _save_activation(self, module, inputs, output):
        self.activations = output.detach()

    def _save_gradient(self, module, grad_input, grad_output):
        self.gradients = grad_output[0].detach()

    def generate(self, image_path: str) -> dict:
        image = Image.open(image_path).convert("RGB")

        input_tensor = transform(image)
        input_tensor = torch.as_tensor(input_tensor)
        input_tensor = input_tensor.unsqueeze(0).to(DEVICE)

        model.zero_grad()

        output = model(input_tensor)

        probabilities = torch.softmax(output, dim=1)

        predicted_index = int(
            torch.argmax(probabilities, dim=1).item()
        )

        confidence = float(
            probabilities[0, predicted_index].item()
        )

        # Backpropagate the predicted class
        score = output[0, predicted_index]
        score.backward()

        if self.activations is None or self.gradients is None:
            raise RuntimeError(
                "Grad-CAM activations or gradients were not captured."
            )

        activations = self.activations[0]
        gradients = self.gradients[0]

        # Global average pooling of gradients
        weights = gradients.mean(
            dim=(1, 2),
            keepdim=True
        )

        # Weighted feature maps
        cam = (weights * activations).sum(dim=0)

        cam = torch.relu(cam)

        # Normalize
        cam_min = cam.min()
        cam_max = cam.max()

        cam = (
            (cam - cam_min)
            / (cam_max - cam_min + 1e-8)
        )

        cam = cam.cpu().numpy()

        # Resize heatmap to original image size
        heatmap = Image.fromarray(
            np.uint8(cam * 255)
        )

        heatmap = heatmap.resize(
            image.size,
            Image.Resampling.BILINEAR
        )

        heatmap_array = np.asarray(
            heatmap,
            dtype=np.float32
        ) / 255.0

        # Apply a full Grad-CAM colour map before blending it with the source
        # photo.  A red-only mask obscures too much detail; this preserves the
        # soil image while clearly showing low-to-high attention regions.
        overlay = np.uint8(colormaps["turbo"](heatmap_array)[..., :3] * 255)
        overlay_image = Image.fromarray(overlay, mode="RGB")

        # Blend the coloured attention map onto the original soil image.
        result = Image.blend(
            image,
            overlay_image,
            alpha=0.45
        )

        # Convert result to Base64
        buffer = BytesIO()

        result.save(
            buffer,
            format="JPEG"
        )

        encoded_image = base64.b64encode(
            buffer.getvalue()
        ).decode("utf-8")

        return {
            "predicted_class": CLASS_NAMES[predicted_index],
            "confidence": round(confidence * 100, 2),
            "activation_peak": round(float(heatmap_array.max()), 4),
            "heatmap_base64": encoded_image,
        }

    def close(self):
        self.forward_handle.remove()
        self.backward_handle.remove()


def generate_gradcam(image_path: str) -> dict:
    """
    Generate Grad-CAM explanation for a soil image.
    """

    cam = GradCAM()

    try:
        return cam.generate(image_path)
    finally:
        cam.close()
