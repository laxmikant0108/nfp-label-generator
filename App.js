import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export default function App() {
  const [poNo, setPoNo] = useState("GEMC-511687701416826");
  const [description, setDescription] = useState(
    "Splice Closure for Optical Fibre Cable 24F"
  );
  const [challan, setChallan] = useState("149 / 2025-26");
  const [consignee, setConsignee] = useState(
    "Ms. Reshma Koli, Kasaba Bawada, Kolhapur"
  );
  const [batchNo, setBatchNo] = useState("240");
  const [totalQty, setTotalQty] = useState("400");
  const [startSerial, setStartSerial] = useState("1");
  const [labels, setLabels] = useState([]);

  const escapeHtml = (v) =>
    String(v || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");

  // Create 4 qty per label
  const generateLabels = () => {
    const qty = parseInt(totalQty);
    const start = parseInt(startSerial);

    if (isNaN(qty) || isNaN(start) || qty <= 0) {
      Alert.alert("Error", "Invalid Quantity or Serial");
      return;
    }

    const totalLabels = Math.ceil(qty / 4);
    let arr = [];

    for (let i = 0; i < totalLabels; i++) {
      const slStart = start + i * 4;
      const remaining = qty - i * 4;
      const currentQty = remaining >= 4 ? 4 : remaining;
      const slEnd = slStart + currentQty - 1;

      arr.push({
        qty: currentQty,
        slRange: `${slStart} - ${slEnd}`,
        caseNo: `${i + 1} / ${totalLabels}`,
      });
    }

    setLabels(arr);
  };

  // PDF EXACT 2 LABELS PER PAGE
  const downloadPDF = async () => {
    if (!labels.length) {
      Alert.alert("Generate labels first");
      return;
    }

    try {
      const date = new Date().toISOString().split("T")[0];
      const filename = `Labels_${totalQty}_Start${startSerial}_${date}.pdf`;

      // Group by sets of 2 (because we want exactly 2 labels/page)
      const pages = [];
      for (let i = 0; i < labels.length; i += 2) {
        pages.push(labels.slice(i, i + 2));
      }

      let html = `
      <html>
      <head>
        <style>
          @page { size: A4 portrait; margin: 12mm; }
          body { font-family: Arial; font-size: 12px; }

          .page {
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            height: 260mm;
          }

          .labelBox {
            width: 100%;
            border: 1px solid #000;
            box-sizing: border-box;
            padding: 0;
            page-break-inside: avoid;
          }

          /* Proper gap between 2 labels */
          .gap {
            height: 18mm;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          th, td {
            border: 1px solid #000;
            padding: 6px;
          }

          th {
            width: 35%;
            text-align: left;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
      `;

      pages.forEach((pair, pageIndex) => {
        html += `<div class="page">`;

        // Label 1
        if (pair[0]) {
          html += buildLabelHTML(pair[0]);
        }

        html += `<div class="gap"></div>`;

        // Label 2
        if (pair[1]) {
          html += buildLabelHTML(pair[1]);
        }

        html += `</div>`;

        if (pageIndex !== pages.length - 1) {
          html += `<div style="page-break-after: always;"></div>`;
        }
      });

      html += `</body></html>`;

      const file = await Print.printToFileAsync({ html });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType: "application/pdf",
          dialogTitle: filename,
        });
      }

    } catch (err) {
      Alert.alert("Error", "PDF failed");
      console.log(err);
    }
  };

  // HTML template for each label block
  const buildLabelHTML = (label) => `
    <div class="labelBox">
      <table>
        <tr><th>NAME OF MANUFACTURER</th><td>Nav Fibro Plastics, Gat No.219, At. Kasurdi, Lane next to Gaurav Farm, Pune-412205 Mo.9822117160</td></tr>
        <tr><th>PO No.</th><td>${escapeHtml(poNo)}</td></tr>
        <tr><th>DESCRIPTION</th><td>${escapeHtml(description)}</td></tr>
        <tr><th>Challan No. & Date</th><td>${escapeHtml(challan)}</td></tr>
        <tr><th>CONSIGNEE</th><td>${escapeHtml(consignee)}</td></tr>
        <tr><th>QTY</th><td>${label.qty}</td></tr>
        <tr><th>Batch No.</th><td>${escapeHtml(batchNo)}</td></tr>
        <tr><th>SL No.</th><td>${label.slRange}</td></tr>
        <tr><th>Case No.</th><td>${label.caseNo}</td></tr>
      </table>
    </div>
  `;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>2 LABELS PER PAGE — GENERATOR</Text>

        <Text style={styles.label}>PO No.</Text>
        <TextInput style={styles.input} value={poNo} onChangeText={setPoNo} />

        <Text style={styles.label}>Description</Text>
        <TextInput style={styles.input} value={description} onChangeText={setDescription} />

        <Text style={styles.label}>Challan No. & Date</Text>
        <TextInput style={styles.input} value={challan} onChangeText={setChallan} />

        <Text style={styles.label}>Consignee</Text>
        <TextInput style={[styles.input, styles.multiline]} multiline value={consignee} onChangeText={setConsignee} />

        <Text style={styles.label}>Batch No.</Text>
        <TextInput style={styles.input} value={batchNo} onChangeText={setBatchNo} />

        <Text style={styles.label}>Total Quantity</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={totalQty} onChangeText={setTotalQty} />

        <Text style={styles.label}>Start Serial</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={startSerial} onChangeText={setStartSerial} />

        <TouchableOpacity style={styles.button} onPress={generateLabels}>
          <Text style={styles.buttonText}>Generate Labels</Text>
        </TouchableOpacity>

        {labels.length > 0 && (
          <TouchableOpacity style={styles.downloadButton} onPress={downloadPDF}>
            <Text style={styles.downloadText}>Download PDF (2 labels per page)</Text>
          </TouchableOpacity>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { padding: 12 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
  },
  label: { marginTop: 10, fontWeight: "bold" },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
  },
  multiline: { height: 70, textAlignVertical: "top" },
  button: {
    backgroundColor: "#007bff",
    padding: 12,
    marginTop: 12,
    borderRadius: 6,
  },
  buttonText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
  downloadButton: {
    backgroundColor: "green",
    padding: 12,
    marginTop: 12,
    borderRadius: 6,
  },
  downloadText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
});
