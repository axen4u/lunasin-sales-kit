"use client";

import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { APP_NAME } from "@/lib/config";

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value)).replace("Rp", "Rp ");
}

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: "Helvetica",
    fontSize: 9,
    lineHeight: 1.4,
    color: "#2C3E50",
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#BDC3C7",
    paddingBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000000",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 10,
    color: "#7F8C8D",
    marginTop: 2,
  },
  metaContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    backgroundColor: "#F8F9FA",
    padding: 10,
    borderRadius: 4,
  },
  metaBlock: {
    flexDirection: "column",
  },
  metaLabel: {
    fontSize: 7,
    textTransform: "uppercase",
    color: "#95A5A6",
    fontWeight: "bold",
  },
  metaVal: {
    fontSize: 9,
    color: "#2C3E50",
    marginTop: 2,
  },
  kpiRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 4,
    padding: 10,
    backgroundColor: "#FFFFFF",
  },
  kpiLabel: {
    fontSize: 7,
    textTransform: "uppercase",
    color: "#718096",
    fontWeight: "bold",
  },
  kpiVal: {
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 4,
  },
  table: {
    flexDirection: "column",
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 4,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#EDF2F7",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#EDF2F7",
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  colDate: { flex: 1 },
  colBon: { flex: 1.2 },
  colCust: { flex: 2 },
  colStatus: { flex: 0.8, textAlign: "center" },
  colOmzet: { flex: 1.5, textAlign: "right" },
  colLaba: { flex: 1.5, textAlign: "right" },
  colOwed: { flex: 1.5, textAlign: "right" },
  headerText: {
    fontSize: 7,
    fontWeight: "bold",
    textTransform: "uppercase",
    color: "#4A5568",
  },
  rowText: {
    fontSize: 8,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 30,
    right: 30,
    borderTopWidth: 1,
    borderTopColor: "#BDC3C7",
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7,
    color: "#95A5A6",
  },
  footerSign: {
    flexDirection: "column",
    alignItems: "center",
    marginTop: 40,
    alignSelf: "flex-end",
  },
  signLine: {
    width: 100,
    borderBottomWidth: 1,
    borderBottomColor: "#2C3E50",
    marginTop: 35,
  },
});

export interface ReportPDFProps {
  data: {
    id: number;
    bon_number: string;
    date: Date;
    customerName: string;
    status: string;
    settlement_date: Date | null;
    is_bonus: boolean;
    ongkir: number;
    description: string | null;
    itemsCount: number;
    recognizedOmzet: number;
    recognizedLaba: number;
    amountOwed: number;
  }[];
  filters: {
    startDate?: string;
    endDate?: string;
    customerName?: string;
    status?: string;
  };
}

export function ReportPDFDocument({ data, filters }: ReportPDFProps) {
  // Compute totals
  let totalOmzet = 0;
  let totalLaba = 0;
  let totalPiutang = 0;

  data.forEach((tx) => {
    totalOmzet += tx.recognizedOmzet;
    totalLaba += tx.recognizedLaba;
    if (tx.status === "Piutang") {
      totalPiutang += tx.amountOwed;
    }
  });

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Laporan Keuangan & Piutang - {APP_NAME}</Text>
          <Text style={styles.subtitle}>Sistem Informasi Manajemen Keuangan Bisnis {APP_NAME} (Mata Uang: IDR)</Text>
        </View>

        {/* Meta info */}
        <View style={styles.metaContainer}>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Filter Periode</Text>
            <Text style={styles.metaVal}>
              {filters.startDate || "Awal"} s/d {filters.endDate || "Hari Ini"}
            </Text>
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Filter Customer</Text>
            <Text style={styles.metaVal}>{filters.customerName || "Semua Pelanggan"}</Text>
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Filter Status</Text>
            <Text style={styles.metaVal}>{filters.status || "Semua Status"}</Text>
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Tanggal Cetak</Text>
            <Text style={styles.metaVal}>{new Date().toLocaleDateString("id-ID")}</Text>
          </View>
        </View>

        {/* KPIs */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Omzet Lunas (Cash-Basis)</Text>
            <Text style={[styles.kpiVal, { color: "#2F855A" }]}>{formatRupiah(totalOmzet)}</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Laba Bersih {APP_NAME}</Text>
            <Text style={[styles.kpiVal, { color: "#2B6CB0" }]}>{formatRupiah(totalLaba)}</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Total outstanding Piutang</Text>
              <Text style={[styles.kpiVal, { color: "#C53030" }]}>{formatRupiah(totalPiutang)}</Text>
            </Text>
          </View>
        </View>

        {/* Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <View style={styles.colDate}><Text style={styles.headerText}>Tanggal</Text></View>
            <View style={styles.colBon}><Text style={styles.headerText}>No. Bon</Text></View>
            <View style={styles.colCust}><Text style={styles.headerText}>Customer</Text></View>
            <View style={styles.colStatus}><Text style={styles.headerText}>Status</Text></View>
            <View style={styles.colOmzet}><Text style={[styles.headerText, { textAlign: "right" }]}>Omzet Lunas</Text></View>
            <View style={styles.colLaba}><Text style={[styles.headerText, { textAlign: "right" }]}>Laba {APP_NAME}</Text></View>
            <View style={styles.colOwed}><Text style={[styles.headerText, { textAlign: "right" }]}>Total Tagihan</Text></View>
          </View>

          {data.length === 0 ? (
            <View style={{ padding: 10, textAlign: "center" }}>
              <Text style={{ color: "#718096" }}>Tidak ada data transaksi yang sesuai filter.</Text>
            </View>
          ) : (
            data.map((tx) => (
              <View key={tx.id} style={styles.tableRow}>
                <View style={styles.colDate}>
                  <Text style={styles.rowText}>
                    {new Date(tx.date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "2-digit" })}
                  </Text>
                </View>
                <View style={styles.colBon}><Text style={[styles.rowText, { fontWeight: "bold" }]}>{tx.bon_number}</Text></View>
                <View style={styles.colCust}><Text style={styles.rowText}>{tx.customerName}</Text></View>
                <View style={styles.colStatus}><Text style={[styles.rowText, { textAlign: "center", fontWeight: "bold", color: tx.status === "Lunas" ? "#2F855A" : "#C53030" }]}>{tx.status}</Text></View>
                <View style={styles.colOmzet}><Text style={[styles.rowText, { textAlign: "right" }]}>{formatRupiah(tx.recognizedOmzet)}</Text></View>
                <View style={styles.colLaba}><Text style={[styles.rowText, { textAlign: "right" }]}>{formatRupiah(tx.recognizedLaba)}</Text></View>
                <View style={styles.colOwed}><Text style={[styles.rowText, { textAlign: "right" }]}>{formatRupiah(tx.amountOwed)}</Text></View>
              </View>
            ))
          )}
        </View>

        {/* Signatures */}
        <View style={styles.footerSign}>
          <Text style={{ fontSize: 8 }}>Administrator {APP_NAME},</Text>
          <View style={styles.signLine} />
        </View>

        {/* Footer info */}
        <View style={styles.footer}>
          <Text>Cetak Otomatis via {APP_NAME} Web App</Text>
          <Text>Halaman 1 dari 1</Text>
        </View>
      </Page>
    </Document>
  );
}
