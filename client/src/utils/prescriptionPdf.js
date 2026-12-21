function sanitizePdfText(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022|\u00B7/g, "*")
    .replace(/\u20B9/g, "Rs.")
    .replace(/\u00B0/g, " deg ")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfLiteral(text) {
  return sanitizePdfText(text)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text, maxChars) {
  const clean = sanitizePdfText(text);
  if (!clean) return ["—"];
  const words = clean.split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    if (word.length > maxChars) {
      if (current) {
        lines.push(current);
        current = "";
      }
      for (let i = 0; i < word.length; i += maxChars) {
        lines.push(word.slice(i, i + maxChars));
      }
      continue;
    }

    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) lines.push(current);
  return lines.length ? lines : ["-"];
}

function formatDisplayDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function buildPrescriptionPdfBlob(prescription, patient, fallbackDoctor = {}) {
  const doctorInfo = prescription.doctor || fallbackDoctor || {};
  const patientInfo = prescription.patient || patient || {};

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 44;
  const contentWidth = pageWidth - marginX * 2;
  const pages = [];
  let cmds = [];
  let y = pageHeight - 44;

  const pushPage = () => {
    pages.push(cmds.join("\n"));
    cmds = [];
    y = pageHeight - 54;
  };

  const ensureSpace = (neededHeight) => {
    if (y - neededHeight < 58) {
      pushPage();
    }
  };

  const drawText = (text, x, yPos, size = 10, font = "F1", rgb = [0.16, 0.2, 0.34]) => {
    cmds.push(
      `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x.toFixed(2)} ${yPos.toFixed(2)} Tm (${escapePdfLiteral(text)}) Tj ET`
    );
  };

  const drawRect = (x, yBottom, w, h, fillRgb, strokeRgb = null) => {
    const ops = [];
    if (fillRgb) ops.push(`${fillRgb[0]} ${fillRgb[1]} ${fillRgb[2]} rg`);
    if (strokeRgb) ops.push(`${strokeRgb[0]} ${strokeRgb[1]} ${strokeRgb[2]} RG 0.75 w`);
    ops.push(`${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`);
    if (fillRgb && strokeRgb) ops.push("B");
    else if (fillRgb) ops.push("f");
    else if (strokeRgb) ops.push("S");
    cmds.push(ops.join(" "));
  };

  const drawLine = (x1, y1, x2, y2, rgb = [0.85, 0.87, 0.94]) => {
    cmds.push(
      `${rgb[0]} ${rgb[1]} ${rgb[2]} RG 0.75 w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`
    );
  };

  // Top Header Banner
  drawRect(marginX, y - 62, contentWidth, 62, [0.39, 0.41, 0.85]);
  drawText("CareConnect e-Prescription", marginX + 18, y - 26, 18, "F2", [1, 1, 1]);
  drawText(
    doctorInfo.hospital || "CareConnect Healthcare Network",
    marginX + 18,
    y - 45,
    10,
    "F1",
    [0.91, 0.92, 1]
  );
  drawText(
    `Rx ID: ${prescription.prescriptionId || "-"}`,
    pageWidth - marginX - 185,
    y - 25,
    10,
    "F2",
    [1, 1, 1]
  );
  drawText(
    `Issued: ${formatDisplayDate(prescription.createdAt || new Date())}`,
    pageWidth - marginX - 185,
    y - 43,
    9.5,
    "F1",
    [0.91, 0.92, 1]
  );

  y -= 80;

  // Doctor & Patient Details Boxes
  const boxGap = 14;
  const boxW = (contentWidth - boxGap) / 2;
  const boxH = 92;
  drawRect(marginX, y - boxH, boxW, boxH, [0.97, 0.97, 1], [0.88, 0.89, 0.96]);
  drawRect(marginX + boxW + boxGap, y - boxH, boxW, boxH, [0.97, 0.97, 1], [0.88, 0.89, 0.96]);

  drawText("PRESCRIBING DOCTOR", marginX + 12, y - 18, 8.5, "F2", [0.39, 0.41, 0.85]);
  drawText(doctorInfo.name || "Doctor", marginX + 12, y - 35, 11, "F2");
  drawText(
    `ID: ${doctorInfo.doctorId || "-"} | ${doctorInfo.department || "-"}`,
    marginX + 12,
    y - 51,
    9,
    "F1",
    [0.36, 0.41, 0.54]
  );
  drawText(
    `Specialization: ${doctorInfo.specialization || "-"}`,
    marginX + 12,
    y - 66,
    9,
    "F1",
    [0.36, 0.41, 0.54]
  );
  drawText(
    `Hospital: ${doctorInfo.hospital || "-"}`,
    marginX + 12,
    y - 81,
    9,
    "F1",
    [0.36, 0.41, 0.54]
  );

  const rxX = marginX + boxW + boxGap;
  drawText("PATIENT DETAILS", rxX + 12, y - 18, 8.5, "F2", [0.39, 0.41, 0.85]);
  drawText(patientInfo.name || "Patient", rxX + 12, y - 35, 11, "F2");
  drawText(
    `Patient ID: ${patientInfo.patientId || "-"}`,
    rxX + 12,
    y - 51,
    9,
    "F1",
    [0.36, 0.41, 0.54]
  );
  drawText(
    `Age / Gender: ${patientInfo.age ?? "-"} yrs / ${patientInfo.gender || "-"}`,
    rxX + 12,
    y - 66,
    9,
    "F1",
    [0.36, 0.41, 0.54]
  );
  drawText(
    `Appointment: ${prescription.appointment?.appointmentId || "General Consultation"}`,
    rxX + 12,
    y - 81,
    9,
    "F1",
    [0.36, 0.41, 0.54]
  );

  y -= boxH + 18;

  // Diagnosis Section
  const diagLines = wrapText(
    prescription.diagnosis || "Not specified",
    86
  );
  const diagBoxH = 28 + diagLines.length * 14;
  ensureSpace(diagBoxH + 14);
  drawRect(marginX, y - diagBoxH, contentWidth, diagBoxH, [1, 1, 1], [0.88, 0.89, 0.96]);
  drawText("DIAGNOSIS / CLINICAL NOTES", marginX + 12, y - 17, 8.5, "F2", [0.39, 0.41, 0.85]);
  diagLines.forEach((line, idx) => {
    drawText(line, marginX + 12, y - 33 - idx * 14, 10, "F1");
  });
  y -= diagBoxH + 18;

  // Medicines Header
  ensureSpace(50);
  drawText("PRESCRIBED MEDICATIONS (Rx)", marginX, y - 4, 11, "F2", [0.16, 0.2, 0.34]);
  y -= 16;

  drawRect(marginX, y - 24, contentWidth, 24, [0.93, 0.94, 0.99], [0.85, 0.87, 0.95]);
  drawText("#", marginX + 8, y - 16, 8.5, "F2", [0.33, 0.38, 0.52]);
  drawText("MEDICINE", marginX + 26, y - 16, 8.5, "F2", [0.33, 0.38, 0.52]);
  drawText("DOSAGE", marginX + 188, y - 16, 8.5, "F2", [0.33, 0.38, 0.52]);
  drawText("FREQUENCY", marginX + 282, y - 16, 8.5, "F2", [0.33, 0.38, 0.52]);
  drawText("DURATION", marginX + 392, y - 16, 8.5, "F2", [0.33, 0.38, 0.52]);
  y -= 24;

  const meds = Array.isArray(prescription.medicines) ? prescription.medicines : [];
  meds.forEach((med, idx) => {
    const nameLines = wrapText(med.medicineName || "-", 26);
    const dosageLines = wrapText(med.dosage || "-", 15);
    const freqLines = wrapText(med.frequency || "-", 18);
    const durLines = wrapText(med.duration || "-", 16);
    const instrLines = med.instructions
      ? wrapText(`Instructions: ${med.instructions}`, 78)
      : [];

    const mainLines = Math.max(
      nameLines.length,
      dosageLines.length,
      freqLines.length,
      durLines.length
    );
    const rowH =
      14 + mainLines * 13 + (instrLines.length ? instrLines.length * 12 + 4 : 0);

    ensureSpace(rowH + 6);

    drawRect(
      marginX,
      y - rowH,
      contentWidth,
      rowH,
      idx % 2 === 0 ? [1, 1, 1] : [0.985, 0.988, 1],
      [0.9, 0.91, 0.96]
    );

    drawText(`${idx + 1}`, marginX + 8, y - 16, 9.5, "F2");
    nameLines.forEach((l, li) =>
      drawText(l, marginX + 26, y - 16 - li * 13, 9.5, "F2")
    );
    dosageLines.forEach((l, li) =>
      drawText(l, marginX + 188, y - 16 - li * 13, 9.5, "F1")
    );
    freqLines.forEach((l, li) =>
      drawText(l, marginX + 282, y - 16 - li * 13, 9.5, "F1")
    );
    durLines.forEach((l, li) =>
      drawText(l, marginX + 392, y - 16 - li * 13, 9.5, "F1")
    );

    if (instrLines.length) {
      const instrStartY = y - 16 - mainLines * 13 - 2;
      instrLines.forEach((l, li) =>
        drawText(l, marginX + 26, instrStartY - li * 12, 8.5, "F1", [0.4, 0.45, 0.58])
      );
    }

    y -= rowH;
  });

  y -= 18;

  // Advice & General Instructions
  if (prescription.generalInstructions) {
    const adviceLines = wrapText(prescription.generalInstructions, 86);
    const adviceH = 28 + adviceLines.length * 14;
    ensureSpace(adviceH + 14);
    drawRect(marginX, y - adviceH, contentWidth, adviceH, [0.98, 0.985, 1], [0.88, 0.89, 0.96]);
    drawText("ADVICE & GENERAL INSTRUCTIONS", marginX + 12, y - 17, 8.5, "F2", [0.39, 0.41, 0.85]);
    adviceLines.forEach((line, idx) => {
      drawText(line, marginX + 12, y - 33 - idx * 14, 9.5, "F1");
    });
    y -= adviceH + 16;
  }

  // Follow-up & Signature Footer
  ensureSpace(75);
  drawText(
    `Recommended Follow-up Date: ${
      prescription.followUpDate
        ? formatDisplayDate(prescription.followUpDate)
        : "As advised"
    }`,
    marginX,
    y - 12,
    10,
    "F2",
    [0.16, 0.2, 0.34]
  );
  drawText(
    `Status: ${prescription.status || "Active"}`,
    pageWidth - marginX - 95,
    y - 12,
    10,
    "F2",
    [0.18, 0.5, 0.34]
  );

  y -= 36;
  drawLine(marginX, y, pageWidth - marginX, y);
  drawText(
    `Digitally signed by ${doctorInfo.name || "Doctor"} (${doctorInfo.doctorId || "CareConnect"})`,
    marginX,
    y - 18,
    9,
    "F1",
    [0.45, 0.49, 0.62]
  );
  drawText(
    "CareConnect Digital Healthcare System",
    pageWidth - marginX - 175,
    y - 18,
    9,
    "F1",
    [0.45, 0.49, 0.62]
  );

  pushPage();

  // Assemble PDF 1.4 Document
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const font1Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const font2Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const pagesPlaceholderIdx = addObj("");
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesPlaceholderIdx} 0 R >>`);

  const pageIds = [];
  for (const streamContent of pages) {
    const streamId = addObj(
      `<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream`
    );
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesPlaceholderIdx} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${font1Id} 0 R /F2 ${font2Id} 0 R >> >> /Contents ${streamId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[pagesPlaceholderIdx - 1] = `<< /Type /Pages /Kids [${pageIds
    .map((id) => `${id} 0 R`)
    .join(" ")}] /Count ${pageIds.length} >>`;

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i += 1) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}

export function downloadPrescriptionPdf(prescription, patient, fallbackDoctor = {}) {
  const blob = buildPrescriptionPdfBlob(prescription, patient, fallbackDoctor);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${prescription.prescriptionId || "CareConnect-Prescription"}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function printPrescription(prescription, patient, fallbackDoctor = {}) {
  const doctorInfo = prescription.doctor || fallbackDoctor || {};
  const patientInfo = prescription.patient || patient || {};
  const medicines = Array.isArray(prescription.medicines)
    ? prescription.medicines
    : [];

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>e-Prescription ${escapeHtml(prescription.prescriptionId || "")}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; margin: 0; padding: 28px; background: #fff; }
    .rx-banner { background: #5a67d8; color: #fff; padding: 20px 24px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .rx-banner h1 { margin: 0 0 4px; font-size: 20px; }
    .rx-banner p { margin: 0; font-size: 12px; opacity: 0.9; }
    .rx-meta { text-align: right; font-size: 12px; line-height: 1.6; }
    .rx-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 18px; }
    .rx-box { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 10px; padding: 14px 16px; }
    .rx-box h3 { margin: 0 0 8px; font-size: 11px; letter-spacing: 0.08em; color: #5a67d8; text-transform: uppercase; }
    .rx-box p { margin: 4px 0; font-size: 13px; }
    .rx-section { border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; margin-bottom: 18px; }
    .rx-section h3 { margin: 0 0 6px; font-size: 11px; letter-spacing: 0.08em; color: #5a67d8; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
    th { background: #eef2ff; color: #334155; text-align: left; padding: 10px 12px; font-size: 12px; border: 1px solid #e2e8f0; }
    td { padding: 10px 12px; font-size: 13px; border: 1px solid #e2e8f0; vertical-align: top; }
    .rx-footer { display: flex; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 14px; font-size: 12px; color: #64748b; margin-top: 22px; }
    @media print { body { padding: 12px; } }
  </style>
</head>
<body>
  <div class="rx-banner">
    <div>
      <h1>CareConnect e-Prescription</h1>
      <p>${escapeHtml(doctorInfo.hospital || "CareConnect Healthcare Network")}</p>
    </div>
    <div class="rx-meta">
      <div><strong>Rx ID:</strong> ${escapeHtml(prescription.prescriptionId || "—")}</div>
      <div><strong>Date:</strong> ${escapeHtml(formatDisplayDate(prescription.createdAt || new Date()))}</div>
      <div><strong>Status:</strong> ${escapeHtml(prescription.status || "Active")}</div>
    </div>
  </div>

  <div class="rx-grid">
    <div class="rx-box">
      <h3>Prescribing Doctor</h3>
      <p><strong>${escapeHtml(doctorInfo.name || "Doctor")}</strong></p>
      <p>ID: ${escapeHtml(doctorInfo.doctorId || "—")}</p>
      <p>${escapeHtml(doctorInfo.department || "—")} · ${escapeHtml(doctorInfo.specialization || "—")}</p>
      <p>${escapeHtml(doctorInfo.hospital || "—")}</p>
    </div>
    <div class="rx-box">
      <h3>Patient Details</h3>
      <p><strong>${escapeHtml(patientInfo.name || "Patient")}</strong></p>
      <p>Patient ID: ${escapeHtml(patientInfo.patientId || "—")}</p>
      <p>Age / Gender: ${escapeHtml(patientInfo.age ?? "—")} yrs / ${escapeHtml(patientInfo.gender || "—")}</p>
      <p>Appointment: ${escapeHtml(prescription.appointment?.appointmentId || "General Consultation")}</p>
    </div>
  </div>

  <div class="rx-section">
    <h3>Diagnosis / Clinical Assessment</h3>
    <p style="margin:0;font-size:13px;">${escapeHtml(prescription.diagnosis || "Not provided")}</p>
  </div>

  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Medicine</th>
        <th>Dosage</th>
        <th>Frequency</th>
        <th>Duration</th>
        <th>Instructions</th>
      </tr>
    </thead>
    <tbody>
      ${medicines
        .map(
          (med, idx) => `<tr>
            <td>${idx + 1}</td>
            <td><strong>${escapeHtml(med.medicineName || "—")}</strong></td>
            <td>${escapeHtml(med.dosage || "—")}</td>
            <td>${escapeHtml(med.frequency || "—")}</td>
            <td>${escapeHtml(med.duration || "—")}</td>
            <td>${escapeHtml(med.instructions || "—")}</td>
          </tr>`
        )
        .join("")}
    </tbody>
  </table>

  ${
    prescription.generalInstructions
      ? `<div class="rx-section"><h3>Advice &amp; General Instructions</h3><p style="margin:0;font-size:13px;">${escapeHtml(
          prescription.generalInstructions
        )}</p></div>`
      : ""
  }

  <p style="font-size:13px;"><strong>Recommended Follow-up Date:</strong> ${escapeHtml(
    prescription.followUpDate
      ? formatDisplayDate(prescription.followUpDate)
      : "As advised"
  )}</p>

  <div class="rx-footer">
    <span>Digitally signed by ${escapeHtml(doctorInfo.name || "Doctor")} (${escapeHtml(
    doctorInfo.doctorId || "CareConnect"
  )})</span>
    <span>CareConnect Digital Healthcare System</span>
  </div>
</body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => {
      iframe.remove();
    }, 1000);
  }, 150);
}
