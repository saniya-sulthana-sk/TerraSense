import jsPDF from "jspdf";

const COLORS = { ink: [28, 29, 31], muted: [103, 104, 106], rule: [194, 194, 194], score: [230, 111, 45], risk: [239, 170, 54], good: [47, 157, 72], low: [211, 67, 70] };

const safe = (value, fallback = "-") => {
  if (value === null || value === undefined || value === "" || value === "undefined" || value === "null") return fallback;
  if (typeof value === "object") {
    const values = Array.isArray(value) ? value : Object.values(value);
    return values.map((item) => safe(item, "")).filter(Boolean).join(" | ") || fallback;
  }
  return String(value);
};

const number = (value, digits = 1) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed.toFixed(digits) : "-";
};

const percentage = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return "-";
  return number(parsed <= 1 ? parsed * 100 : parsed);
};

const labelsByLanguage = {
  en: { title: "SOIL HEALTH REPORT", continued: "continued", score: "SOIL HEALTH SCORE", risk: "DEGRADATION RISK", nutrients: "NUTRIENT LEVELS", soil: "SOIL TYPE (FROM PHOTO)", apply: "WHAT TO APPLY", crops: "BEST-SUITED CROPS", trend: "LONG-TERM TREND", notes: "ASSESSMENT NOTES", confidence: "confidence", index: "index", adequate: "ADEQUATE", low: "LOW", acidic: "ACIDIC", alkaline: "ALKALINE", normal: "NORMAL", unknown: "UNKNOWN", noFertilizer: "No fertilizer recommendation available.", noTrend: "Soil health trend is available in the assessment history.", projection: "90-day projection", critical: "Reaches critical in about", seasons: "season(s) if unchanged.", guidance: "Review the nutrient and crop recommendations with local agricultural guidance.", disclaimer: "Rates are indicative and should be calibrated against local agricultural recommendations before acting.", footer: "AI Soil Health Assessment System | Decision support only", page: "Page", organic: "organic matter", moisture: "moisture", reliability: "model reliability", nextBest: "next best", gradcam: "Grad-CAM", focus: "focus", total: "total", reviewed: "reviewed" },
  hi: { title: "मृदा स्वास्थ्य रिपोर्ट", continued: "जारी", score: "मृदा स्वास्थ्य स्कोर", risk: "मृदा क्षरण जोखिम", nutrients: "पोषक तत्व स्तर", soil: "मिट्टी का प्रकार (फोटो से)", apply: "क्या उपयोग करें", crops: "सबसे उपयुक्त फसलें", trend: "दीर्घकालिक रुझान", notes: "मूल्यांकन नोट्स", confidence: "विश्वास", index: "सूचकांक", adequate: "पर्याप्त", low: "कम", acidic: "अम्लीय", alkaline: "क्षारीय", normal: "सामान्य", unknown: "अज्ञात", noFertilizer: "उर्वरक की अनुशंसा उपलब्ध नहीं है।", noTrend: "मृदा स्वास्थ्य का रुझान उपलब्ध है।", projection: "90 दिन का अनुमान", critical: "यदि स्थिति ऐसी ही रही तो गंभीर स्तर लगभग", seasons: "मौसम में पहुँचेगा।", guidance: "पोषक तत्व और फसल अनुशंसाओं की स्थानीय कृषि मार्गदर्शन से पुष्टि करें।", disclaimer: "मात्राएं संकेतात्मक हैं और उपयोग से पहले स्थानीय कृषि अनुशंसाओं के अनुसार समायोजित करें।", footer: "AI मृदा स्वास्थ्य मूल्यांकन प्रणाली | केवल निर्णय सहायता", page: "पृष्ठ", organic: "जैविक पदार्थ", moisture: "नमी", reliability: "मॉडल विश्वसनीयता", nextBest: "अगला बेहतर", gradcam: "ग्रेड-कैम", focus: "केंद्र", total: "कुल", reviewed: "समीक्षित" },
  kn: { title: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ವರದಿ", continued: "ಮುಂದುವರಿಕೆ", score: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸ್ಕೋರ್", risk: "ಮಣ್ಣಿನ ಕ್ಷಯದ ಅಪಾಯ", nutrients: "ಪೋಷಕಾಂಶ ಮಟ್ಟಗಳು", soil: "ಮಣ್ಣಿನ ವಿಧ (ಫೋಟೋದಿಂದ)", apply: "ಏನು ಬಳಸಬೇಕು", crops: "ಅತ್ಯುತ್ತಮ ಬೆಳೆಗಳು", trend: "ದೀರ್ಘಕಾಲೀನ ಪ್ರವೃತ್ತಿ", notes: "ಮೌಲ್ಯಮಾಪನ ಟಿಪ್ಪಣಿಗಳು", confidence: "ವಿಶ್ವಾಸ", index: "ಸೂಚ್ಯಂಕ", adequate: "ಸಾಕಷ್ಟು", low: "ಕಡಿಮೆ", acidic: "ಆಮ್ಲೀಯ", alkaline: "ಕ್ಷಾರೀಯ", normal: "ಸಾಮಾನ್ಯ", unknown: "ತಿಳಿದಿಲ್ಲ", noFertilizer: "ರಸಗೊಬ್ಬರ ಶಿಫಾರಸು ಲಭ್ಯವಿಲ್ಲ.", noTrend: "ಮಣ್ಣಿನ ಆರೋಗ್ಯದ ಪ್ರವೃತ್ತಿ ಲಭ್ಯವಿದೆ.", projection: "90 ದಿನಗಳ ಅಂದಾಜು", critical: "ಬದಲಾವಣೆ ಇಲ್ಲದಿದ್ದರೆ ಗಂಭೀರ ಮಟ್ಟವನ್ನು ಸುಮಾರು", seasons: "ಋತುವಿನಲ್ಲಿ ತಲುಪುತ್ತದೆ.", guidance: "ಪೋಷಕಾಂಶ ಮತ್ತು ಬೆಳೆ ಶಿಫಾರಸುಗಳನ್ನು ಸ್ಥಳೀಯ ಕೃಷಿ ಮಾರ್ಗದರ್ಶನದೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.", disclaimer: "ಪ್ರಮಾಣಗಳು ಸೂಚಕವಾಗಿವೆ; ಬಳಸುವ ಮೊದಲು ಸ್ಥಳೀಯ ಕೃಷಿ ಶಿಫಾರಸುಗಳೊಂದಿಗೆ ಹೊಂದಿಸಿ.", footer: "AI ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಮೌಲ್ಯಮಾಪನ ವ್ಯವಸ್ಥೆ | ನಿರ್ಧಾರ ಸಹಾಯಕ್ಕಾಗಿ ಮಾತ್ರ", page: "ಪುಟ", organic: "ಸಾವಯವ ಪದಾರ್ಥ", moisture: "ತೇವಾಂಶ", reliability: "ಮಾದರಿ ವಿಶ್ವಾಸಾರ್ಹತೆ", nextBest: "ಮುಂದಿನ ಉತ್ತಮ", gradcam: "ಗ್ರೇಡ್-ಕ್ಯಾಮ್", focus: "ಕೇಂದ್ರ", total: "ಒಟ್ಟು", reviewed: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ" },
  te: { title: "నేల ఆరోగ్య నివేదిక", continued: "కొనసాగింపు", score: "నేల ఆరోగ్య స్కోర్", risk: "నేల క్షీణత ప్రమాదం", nutrients: "పోషక స్థాయిలు", soil: "నేల రకం (ఫోటో నుండి)", apply: "ఏమి ఉపయోగించాలి", crops: "అత్యంత అనుకూల పంటలు", trend: "దీర్ఘకాలిక ధోరణి", notes: "మూల్యాంకన గమనికలు", confidence: "నమ్మకం", index: "సూచిక", adequate: "సరిపడే", low: "తక్కువ", acidic: "ఆమ్ల", alkaline: "క్షార", normal: "సాధారణ", unknown: "తెలియదు", noFertilizer: "ఎరువుల సిఫార్సు అందుబాటులో లేదు.", noTrend: "నేల ఆరోగ్య ధోరణి అందుబాటులో ఉంది.", projection: "90 రోజుల అంచనా", critical: "మార్పు లేకపోతే కీలక స్థాయికి సుమారు", seasons: "సీజన్‌లో చేరుతుంది.", guidance: "పోషకాలు మరియు పంట సిఫార్సులను స్థానిక వ్యవసాయ మార్గదర్శకంతో పరిశీలించండి.", disclaimer: "మోతాదులు సూచికాత్మకమైనవి; ఉపయోగించే ముందు స్థానిక వ్యవసాయ సిఫార్సులతో సరిచూడండి.", footer: "AI నేల ఆరోగ్య అంచనా వ్యవస్థ | నిర్ణయ సహాయం కోసం మాత్రమే", page: "పేజీ", organic: "సేంద్రీయ పదార్థం", moisture: "తేమ", reliability: "మోడల్ విశ్వసనీయత", nextBest: "తదుపరి ఉత్తమ", gradcam: "గ్రేడ్-క్యామ్", focus: "కేంద్రం", total: "మొత్తం", reviewed: "సమీక్షించబడింది" },
};

const fontFiles = { hi: "/fonts/NotoSansDevanagari-Regular.ttf", kn: "/fonts/NotoSansKannada-Regular.ttf", te: "/fonts/NotoSansTelugu-Regular.ttf" };
const fontCache = new Map();

async function usePdfFont(doc, language) {
  if (language === "en") return "helvetica";
  if (!fontFiles[language]) return "helvetica";
  if (!fontCache.has(language)) {
    fontCache.set(language, fetch(fontFiles[language]).then(async (response) => {
      if (!response.ok) throw new Error(`Unable to load PDF font: ${language}`);
      const bytes = new Uint8Array(await response.arrayBuffer());
      let binary = "";
      for (let index = 0; index < bytes.length; index += 1) binary += String.fromCharCode(bytes[index]);
      return btoa(binary);
    }));
  }
  try {
    doc.addFileToVFS(`${language}.ttf`, await fontCache.get(language));
    doc.addFont(`${language}.ttf`, "ReportUnicode", "normal");
    doc.addFont(`${language}.ttf`, "ReportUnicode", "bold");
    return "ReportUnicode";
  } catch {
    return "helvetica";
  }
}

export async function generateSoilHealthReport(result, language = "en") {
  if (!result) throw new Error("No soil analysis result available.");
  const doc = new jsPDF();
  const pdfFont = await usePdfFont(doc, language);
  const pageWidth = 210;
  const margin = 15;
  const setText = (color = COLORS.ink) => doc.setTextColor(...color);
  const contentWidth = pageWidth - margin * 2;
  const fieldName = safe(result.field_name || result.fieldName, "Soil analysis");
  const region = safe(result.region || result.location, "");
  const area = result.area_acres || result.acres || result.field_area_acres;
  const risk = result.degradation_risk || {};
  const deficiencies = result.deficiencies || [];
  const applications = result.applications || [];
  const crops = result.recommended_crops || [];
  const trend = result.degradation_trend;
  const labels = labelsByLanguage[language] || labelsByLanguage.en;
  const dateValue = result.sampled_at || result.date;
  const dateText = dateValue ? new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" }).format(new Date(dateValue)) : "-";
  const divider = (y) => { doc.setDrawColor(...COLORS.rule); doc.setLineWidth(0.35); doc.line(margin, Math.min(y, 273), pageWidth - margin, Math.min(y, 273)); };
  const wrapped = (text, x, y, width, lineHeight = 5) => { const lines = doc.splitTextToSize(safe(text), width); doc.text(lines, x, y); return y + lines.length * lineHeight; };
  const section = (title, y) => { divider(y); setText(); doc.setFont(pdfFont, "bold"); doc.setFontSize(13); doc.text(title.toUpperCase(), margin, y + 11); return y + 19; };
  const tagColor = (value) => /low|acid|poor|critical|declin/i.test(value) ? COLORS.low : COLORS.good;
  const tag = (value, y) => { doc.setFillColor(...tagColor(value)); doc.rect(pageWidth - margin - 36, y - 6, 36, 7, "F"); doc.setTextColor(255, 255, 255); doc.setFont(pdfFont, "bold"); doc.setFontSize(9); doc.text(safe(value).toUpperCase(), pageWidth - margin - 18, y - 1, { align: "center" }); };
  const header = (continued = false) => {
    setText(); doc.setFont(pdfFont, "bold"); doc.setFontSize(22); doc.text(continued ? `${region ? `${region} | ` : ""}${fieldName} - ${labels.continued}` : labels.title, margin, 22);
    doc.setFont(pdfFont, "normal"); doc.setFontSize(12); doc.text(`${region ? `${region}  |  ` : ""}${fieldName}`, margin, 32); if (area) doc.text(`${number(area)} ha`, pageWidth - margin, 32, { align: "right" });
    doc.setFontSize(9); setText(COLORS.muted); doc.text(`Analysis #${safe(result.id)}   ${dateText}`, margin, 40); if (region) doc.text(region, pageWidth - margin, 40, { align: "right" }); divider(49);
  };

  header();
  let y = 57;
  const cardWidth = (contentWidth - 7) / 2;
  [{ x: margin, color: COLORS.score, title: labels.score, value: number(result.soil_health_score), label: safe(result.overall_status, labels.unknown) }, { x: margin + cardWidth + 7, color: COLORS.risk, title: labels.risk, value: number(risk.risk_index, 2), label: safe(risk.risk_level, labels.unknown) }].forEach((card) => {
    doc.setFillColor(...card.color); doc.rect(card.x, y, cardWidth, 30, "F"); doc.setTextColor(255, 255, 255); doc.setFont(pdfFont, "normal"); doc.setFontSize(10); doc.text(card.title, card.x + 6, y + 8); doc.setFont(pdfFont, "bold"); doc.setFontSize(22); doc.text(`${card.value}${card.title === labels.score ? " / 100" : ""}`, card.x + 6, y + 22); doc.setFontSize(11); doc.text(card.label.toUpperCase(), card.x + cardWidth - 6, y + 21, { align: "right" });
  });
  y += 42;

  y = section(labels.nutrients, y);
  const rows = [["Nitrogen (N)", result.nitrogen, labels.index, deficiencies.find((item) => /nitrogen|\bn\b/i.test(item.nutrient || ""))?.severity || labels.adequate], ["Phosphorus (P)", result.phosphorus, labels.index, deficiencies.find((item) => /phosphorus|\bp\b/i.test(item.nutrient || ""))?.severity || labels.adequate], ["Potassium (K)", result.potassium, labels.index, deficiencies.find((item) => /potassium|\bk\b/i.test(item.nutrient || ""))?.severity || labels.adequate], ["pH", result.ph, "", Number(result.ph) < 6.5 ? labels.acidic : Number(result.ph) > 7.5 ? labels.alkaline : labels.normal]];
  rows.forEach(([label, value, unit, status]) => { setText(); doc.setFont(pdfFont, "normal"); doc.setFontSize(11); doc.text(label, margin + 3, y); doc.setFont(pdfFont, "bold"); doc.text(`${number(value)}${unit ? ` ${unit}` : ""}`, 80, y); tag(status, y); y += 9; });
  setText(COLORS.muted); doc.setFont(pdfFont, "normal"); doc.setFontSize(9); doc.text(`${labels.organic}: ${number(result.organic_matter)}%   ${labels.moisture}: ${number(result.moisture)}%`, margin + 3, y + 1); y += 16;

  y = section(labels.soil, y);
  const heatmap = result.gradcam?.heatmap_base64 || result.gradcam?.image_base64 || result.gradcam?.image;
  const textWidth = heatmap ? 122 : contentWidth;
  setText(); doc.setFont(pdfFont, "bold"); doc.setFontSize(14); doc.text(safe(result.soil_type), margin + 3, y); doc.setFont(pdfFont, "normal"); doc.setFontSize(11); doc.text(`${percentage(result.soil_confidence)}% ${labels.confidence}`, margin + 53, y); y += 8; doc.setFontSize(9); y = wrapped(`${labels.reliability}: ${safe(result.model_reliability, labels.unknown)} | ${labels.nextBest}: ${safe(result.next_best_soil, "-")}`, margin + 3, y, textWidth, 4.5); if (result.model_warning) y = wrapped(result.model_warning, margin + 3, y + 2, textWidth, 4.5);
  if (heatmap) { try { const imageData = heatmap.startsWith("data:") ? heatmap : `data:image/jpeg;base64,${heatmap}`; doc.addImage(imageData, "JPEG", pageWidth - margin - 36, y - 23, 36, 36); doc.setFontSize(7); doc.text(`${labels.gradcam} - ${labels.focus}: ${safe(result.gradcam.focus, "image")}`, pageWidth - margin, y + 16, { align: "right" }); } catch { /* Invalid image data should not prevent report creation. */ } } y += 17;

  y = section(labels.apply, y);
  applications.forEach((item) => { const name = safe(item.nutrient || item.fertilizer || item.formulation); const dose = safe(item.total_dose || item.indicative_dose_kg_per_ha || item.dose); if (y > 265) { doc.addPage(); header(true); y = 62; } setText(); doc.setFont(pdfFont, "bold"); doc.setFontSize(11); doc.text(name, margin + 3, y); doc.setFont(pdfFont, "normal"); doc.text(`${dose}${dose !== "-" ? ` ${labels.total}` : ""}`, 80, y); y += 6; if (item.schedule) y = wrapped(item.schedule, margin + 10, y, contentWidth - 13, 4.5) + 3; });
  if (!applications.length) { setText(COLORS.muted); doc.setFontSize(9); doc.text(labels.noFertilizer, margin + 3, y); y += 7; }
  if (y > 242) { doc.addPage(); header(true); y = 62; }
  y = section(labels.crops, y + 3);
  crops.slice(0, 8).forEach((crop) => { const name = typeof crop === "string" ? crop : crop?.name || crop?.crop || "Crop"; const rating = crop?.compatibility_score ?? crop?.suitability ?? crop?.confidence; if (y > 265) { doc.addPage(); header(true); y = 62; } setText(); doc.setFont(pdfFont, "normal"); doc.setFontSize(11); doc.text(safe(name), margin + 3, y); doc.setFont(pdfFont, "bold"); doc.text(`${rating === undefined ? "-" : `${number(rating, 0)}%`}  ${safe(crop?.rating || crop?.suitability_label, labels.reviewed)}`, 80, y); y += 7; });

  if (y > 242) { doc.addPage(); header(true); y = 62; }
  if (trend) { y = section(`${labels.trend}  ${safe(trend.trend)}`, y); setText(); doc.setFont(pdfFont, "normal"); doc.setFontSize(11); y = wrapped(trend.summary || trend.message || labels.noTrend, margin + 3, y, contentWidth - 6, 5.5) + 8; if (trend.predicted_health_score_90_days !== undefined) y = wrapped(`${labels.projection}: ${safe(trend.predicted_health_score_90_days)}. ${labels.critical} ${safe(trend.seasons_to_critical, "-")} ${labels.seasons}`, margin + 3, y, contentWidth - 6, 5.5) + 5; }
  y = section(labels.notes, y + 6); setText(COLORS.muted); doc.setFont(pdfFont, "normal"); doc.setFontSize(9); y = wrapped(result.ph_guidance || labels.guidance, margin + 3, y, contentWidth - 6, 4.5) + 8; wrapped(result.disclaimer || labels.disclaimer, margin + 3, y, contentWidth - 6, 4.5);
  const pageCount = doc.internal.getNumberOfPages(); for (let page = 1; page <= pageCount; page += 1) { doc.setPage(page); setText(COLORS.muted); doc.setFont(pdfFont, "normal"); doc.setFontSize(7); doc.text(labels.footer, margin, 286); doc.text(`${labels.page} ${page} / ${pageCount}`, pageWidth - margin, 286, { align: "right" }); }
  doc.save(`soil-health-report-${result.id || "analysis"}.pdf`);
}