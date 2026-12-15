from pathlib import Path
from typing import cast

import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image


# --------------------------------------------------
# 1. Model path
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_PATH = BASE_DIR / "models" / "cnn" / "soil_model_resnet18.pth"


# --------------------------------------------------
# 2. Soil classes
# --------------------------------------------------

CLASS_NAMES = [
    "Alluvial Soil",
    "Black Soil",
    "Clay Soil",
    "Laterite Soil",
    "Red Soil",
    "Yellow Soil",
]


# --------------------------------------------------
# 3. Device
# --------------------------------------------------

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")


# --------------------------------------------------
# 4. Create ResNet18 model
# --------------------------------------------------

model = models.resnet18(weights=None)

model.fc = nn.Linear(
    model.fc.in_features,
    6
)


# --------------------------------------------------
# 5. Load trained model
# --------------------------------------------------

model.load_state_dict(
    torch.load(
        MODEL_PATH,
        map_location=DEVICE
    )
)

model = model.to(DEVICE)

model.eval()


# --------------------------------------------------
# 6. Same preprocessing used during training
# --------------------------------------------------

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
])


# --------------------------------------------------
# 7. Prediction function
# --------------------------------------------------

def predict_soil(image_path: str):

    image = Image.open(image_path).convert("RGB")

    image_tensor = cast(torch.Tensor, transform(image))

    image_tensor = image_tensor.unsqueeze(0)

    image_tensor = image_tensor.to(DEVICE)


    with torch.no_grad():

        outputs = model(image_tensor)

        probabilities = torch.softmax(outputs, dim=1)

        confidence, predicted_index = torch.max(
            probabilities,
            dim=1
        )


    predicted_class = CLASS_NAMES[
        int(predicted_index.item())
    ]

    confidence_percentage = (
        confidence.item() * 100
    )


    return {
        "soil_type": predicted_class,
        "confidence": round(
            confidence_percentage,
            2
        )
    }
