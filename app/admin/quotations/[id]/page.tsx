'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

type QItem = { particular: string; qty: number; unit: string; ratePerUnit: number; subtotal: number };
type Quotation = { id: string; quotation_number: string; party_name: string; party_mobile: string | null; party_address: string | null; items: QItem[]; subtotal: number; tax_percent: number; tax_amount: number; discount: number; total_amount: number; valid_days: number; notes: string | null; status: string; created_at: string };

export default function QuotationDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/quotations/' + id).then((r) => r.json()).then((d) => { if (isMounted) setQuotation(d.quotation || null); }).finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, [id]);

  async function updateStatus(status: string) {
    await fetch('/api/quotations/' + id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    setQuotation((q) => q ? Object.assign({}, q, { status }) : q);
  }

  async function downloadPDF() {
    if (!quotation) return;
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');
    const doc = new jsPDF();
    const ml = 14;
    const pw = 210;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('Angel Waste Paper Mart', pw / 2, 18, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Scrap Dealers & Recyclers', pw / 2, 24, { align: 'center' });

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('QUOTATION', pw / 2, 34, { align: 'center' });

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Quotation No: ' + quotation.quotation_number, ml, 44);
    doc.text('Date: ' + new Date(quotation.created_at).toLocaleDateString('en-IN'), pw - ml, 44, { align: 'right' });
    doc.text('Valid for: ' + quotation.valid_days + ' days', pw - ml, 49, { align: 'right' });
    doc.text('To: ' + quotation.party_name, ml, 50);
    if (quotation.party_mobile) doc.text('Mobile: ' + quotation.party_mobile, ml, 55);
    if (quotation.party_address) doc.text('Address: ' + quotation.party_address, ml, 60);

    autoTable(doc, {
      startY: 68,
      margin: { left: ml, right: ml },
      head: [['#', 'Item / Material', 'Qty', 'Unit', 'Rate', 'Amount']],
      body: (quotation.items || []).map((it, i) => [i + 1, it.particular, it.qty, it.unit, 'Rs.' + Number(it.ratePerUnit).toFixed(2), 'Rs.' + Number(it.subtotal).toFixed(2)]),
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 65 },
        2: { cellWidth: 20, halign: 'right' },
        3: { cellWidth: 20, halign: 'center' },
        4: { cellWidth: 30, halign: 'right' },
        5: { cellWidth: 30, halign: 'right' },
      },
      headStyles: { fillColor: [34, 197, 94], textColor: 255, fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 9 },
    });

    const fy = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY || 100;
    let ty = fy + 5;
    const sl = pw - ml - 65;
    const sr = pw - ml;

    doc.setFontSize(9);
    doc.text('Subtotal:', sl, ty); doc.text('Rs.' + Number(quotation.subtotal).toFixed(2), sr, ty, { align: 'right' }); ty += 5;
    if (quotation.tax_percent > 0) { doc.text('Tax (' + quotation.tax_percent + '%):', sl, ty); doc.text('Rs.' + Number(quotation.tax_amount).toFixed(2), sr, ty, { align: 'right' }); ty += 5; }
    if (quotation.discount > 0) { doc.text('Discount:', sl, ty); doc.text('-Rs.' + Number(quotation.discount).toFixed(2), sr, ty, { align: 'right' }); ty += 5; }
    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL:', sl, ty); doc.text('Rs.' + Number(quotation.total_amount).toFixed(2), sr, ty, { align: 'right' }); ty += 8;

    if (quotation.notes) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('Terms & Notes:', ml, ty); ty += 4;
      const noteLines = doc.splitTextToSize(quotation.notes, pw - ml * 2);
      doc.text(noteLines, ml, ty); ty += noteLines.length * 4 + 4;
    }

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('This is a computer-generated quotation. Prices are subject to change based on market conditions.', pw / 2, ty + 5, { align: 'center' });

    doc.save(quotation.quotation_number + '.pdf');
  }

  function sendWhatsApp() {
    if (!quotation || !quotation.party_mobile) return;
    const msg = 'Hello ' + quotation.party_name + ', please find your quotation from Angel Waste Paper Mart.\n\nQuotation No: ' + quotation.quotation_number + '\nDate: ' + new Date(quotation.created_at).toLocaleDateString('en-IN') + '\nValid for: ' + quotation.valid_days + ' days\nTotal: Rs.' + Number(quotation.total_amount).toFixed(2) + '\n\nThank you!';
    window.open('https://wa.me/91' + quotation.party_mobile + '?text=' + encodeURIComponent(msg), '_blank');
  }

  if (loading) return <div className="text-gray-400 p-4">Loading...</div>;
  if (!quotation) return <div className="text-gray-400 p-4">Quotation not found</div>;

  return (
    <div className="max-w-2xl">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
        <Link href="/admin/quotations" className="text-green-600 text-sm font-medium">‹ All Quotations</Link>
        <div className="flex flex-wrap gap-2">
          <button onClick={downloadPDF} className="bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-xl">Download PDF</button>
          {quotation.party_mobile && <button onClick={sendWhatsApp} className="bg-green-600 text-white text-sm font-medium px-4 py-2 rounded-xl">Send WhatsApp</button>}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-4">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Angel Waste Paper Mart</h1>
            <p className="text-gray-500 text-sm">QUOTATION</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-gray-900">{quotation.quotation_number}</p>
            <p className="text-xs text-gray-500">{new Date(quotation.created_at).toLocaleDateString('en-IN')}</p>
            <p className="text-xs text-gray-400">Valid {quotation.valid_days} days</p>
          </div>
        </div>

        <div className="mb-5 pb-4 border-b border-gray-100">
          <p className="text-xs text-gray-400 mb-1">To</p>
          <p className="font-semibold text-gray-900">{quotation.party_name}</p>
          {quotation.party_mobile && <p className="text-sm text-gray-600">{quotation.party_mobile}</p>}
          {quotation.party_address && <p className="text-sm text-gray-600">{quotation.party_address}</p>}
        </div>

        <table className="w-full text-sm mb-5">
          <thead className="border-b border-gray-200 text-left">
            <tr>
              <th className="pb-2 text-gray-500 font-medium">Item</th>
              <th className="pb-2 text-gray-500 font-medium text-right">Qty</th>
              <th className="pb-2 text-gray-500 font-medium text-right">Rate</th>
              <th className="pb-2 text-gray-500 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(quotation.items || []).map((it, i) => (
              <tr key={i}>
                <td className="py-2 text-gray-800">{it.particular}</td>
                <td className="py-2 text-right text-gray-600">{it.qty} {it.unit}</td>
                <td className="py-2 text-right text-gray-600">Rs.{Number(it.ratePerUnit).toFixed(2)}</td>
                <td className="py-2 text-right font-medium">Rs.{Number(it.subtotal).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-56 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>Rs.{Number(quotation.subtotal).toFixed(2)}</span></div>
            {quotation.tax_percent > 0 && <div className="flex justify-between"><span className="text-gray-500">Tax ({quotation.tax_percent}%)</span><span>Rs.{Number(quotation.tax_amount).toFixed(2)}</span></div>}
            {quotation.discount > 0 && <div className="flex justify-between"><span className="text-gray-500">Discount</span><span>-Rs.{Number(quotation.discount).toFixed(2)}</span></div>}
            <div className="flex justify-between pt-2 border-t border-gray-200 font-bold text-base">
              <span>Total</span><span className="text-green-700">Rs.{Number(quotation.total_amount).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {quotation.notes && <div className="mt-4 pt-4 border-t border-gray-100"><p className="text-xs text-gray-500 mb-1">Terms &amp; Notes</p><p className="text-sm text-gray-700">{quotation.notes}</p></div>}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <p className="text-sm font-medium text-gray-700 mb-3">Update Status</p>
        <div className="flex flex-wrap gap-2">
          {['draft', 'sent', 'accepted', 'rejected'].map((s) => (
            <button key={s} onClick={() => updateStatus(s)} className={'px-4 py-2 rounded-xl text-sm font-medium border ' + (quotation.status === s ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-700 border-gray-300')}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}