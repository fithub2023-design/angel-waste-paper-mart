import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { Invoice } from '@/types'

export function generateBillPDF(invoice: Invoice): void {
  const doc = new jsPDF()
  
  // Header
  doc.setFontSize(20)
  doc.setTextColor(34, 197, 94) // green
  doc.text('Angel Waste Paper Mart', 14, 20)
  
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text('Scrap Dealers & Recyclers', 14, 27)
  doc.text(`Phone: ${process.env.NEXT_PUBLIC_BUSINESS_PHONE}`, 14, 33)
  
  // Invoice details (right side)
  doc.setFontSize(12)
  doc.setTextColor(0, 0, 0)
  doc.text(`Invoice: ${invoice.invoice_number}`, 140, 20)
  doc.setFontSize(10)
  doc.text(`Date: ${new Date(invoice.created_at).toLocaleDateString('en-IN')}`, 140, 27)
  
  // Customer
  doc.setFontSize(11)
  doc.text('Bill To:', 14, 50)
  doc.setFont('helvetica', 'bold')
  doc.text(invoice.customer_name, 14, 57)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(invoice.customer_mobile, 14, 63)
  
  // Items table
  autoTable(doc, {
    startY: 75,
    head: [['Item', 'Weight (kg)', 'Rate/kg', 'Amount (₹)']],
    body: invoice.items.map(item => [
      item.particular,
      item.weight_kg.toFixed(2),
      `₹${item.rate_per_kg}`,
      `₹${item.subtotal.toFixed(2)}`
    ]),
    foot: [
      ['', `Total: ${invoice.total_weight_kg.toFixed(2)} kg`, '', `₹${invoice.subtotal.toFixed(2)}`],
      ...(invoice.transport_charge > 0 ? [['', '', 'Transport', `₹${invoice.transport_charge}`]] : []),
      ...(invoice.discount > 0 ? [['', '', 'Discount', `-₹${invoice.discount}`]] : []),
      [{ content: `Grand Total: ₹${invoice.total_amount.toFixed(2)}`, colSpan: 4, styles: { fontStyle: 'bold', fontSize: 13 } }]
    ],
    headStyles: { fillColor: [34, 197, 94] },
    footStyles: { fillColor: [240, 253, 244], textColor: [0, 0, 0] }
  })
  
  doc.save(`${invoice.invoice_number}.pdf`)
}