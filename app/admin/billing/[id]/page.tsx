'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useRef } from 'react';

type InvoiceItem = { id: string; particular: string; weight_kg: number; rate_per_kg: number; subtotal: number };
type Invoice = { id: string; invoice_number: string; customer_name: string; customer_mobile: string; customer_address: string | null; subtotal: number; transport_charge: number; extra_charge: number; discount: number; total_amount: number; total_weight_kg: number; created_at: string };

export default function InvoiceDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const billRef = useRef<HTMLDivElement>(null);

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendMobile, setSendMobile] = useState('');
  const [useSameNumber, setUseSameNumber] = useState(true);
  const [sendEmail, setSendEmail] = useState('');
  const [thermalMode, setThermalMode] = useState(false);
  const [bookingQrUrl, setBookingQrUrl] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function fetchInvoice() {
      try {
        const res = await fetch('/api/billing/' + id);
        const data = await res.json();
        if (isMounted) {
          setInvoice(data.invoice || null);
          setItems(data.items || []);
          if (data.invoice) setSendMobile(data.invoice.customer_mobile);
        }
      } catch {
        if (isMounted) setInvoice(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchInvoice();
    return () => { isMounted = false; };
  }, [id]);


  useEffect(() => {
  let active = true;

  async function generateBookingQr() {
    try {
      const QRCode = await import('qrcode');
      const { COMPANY_CONFIG } = await import('@/lib/config');

      const qrUrl = await QRCode.toDataURL(
        COMPANY_CONFIG.bookingUrl,
        {
          width: 240,
          margin: 1,
          errorCorrectionLevel: 'M',
          color: {
            dark: '#000000',
            light: '#ffffff',
          },
        },
      );

      if (active) {
        setBookingQrUrl(qrUrl);
      }
    } catch (error) {
      console.error('Failed to generate booking QR:', error);
    }
  }

  generateBookingQr();

  return () => {
    active = false;
  };
}, []);

 async function downloadPDF() {
    if (!invoice) return;
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');
    const QRCode = await import('qrcode');
    const { COMPANY_CONFIG } = await import('@/lib/config');

    const isA4 = !thermalMode;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: isA4 ? 'a4' : [80, 220] });
    const pw = isA4 ? 210 : 80;
    const ml = isA4 ? 14 : 4;
    const mr = isA4 ? 14 : 4;
    const usableW = pw - ml - mr;

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isA4 ? 16 : 10);
    doc.text(COMPANY_CONFIG.name, pw / 2, isA4 ? 16 : 8, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(isA4 ? 9 : 6.5);
    doc.text(COMPANY_CONFIG.tagline, pw / 2, isA4 ? 21 : 12, { align: 'center' });
    doc.text(COMPANY_CONFIG.address, pw / 2, isA4 ? 26 : 16, { align: 'center' });
    doc.text('Ph: ' + COMPANY_CONFIG.phone + (COMPANY_CONFIG.email ? '  |  ' + COMPANY_CONFIG.email : ''), pw / 2, isA4 ? 31 : 20, { align: 'center' });
    if (COMPANY_CONFIG.gstin) {
      doc.text('GSTIN: ' + COMPANY_CONFIG.gstin, pw / 2, isA4 ? 36 : 24, { align: 'center' });
    }

    doc.setDrawColor(34, 197, 94);
    doc.setLineWidth(0.5);
    const headerEnd = isA4 ? (COMPANY_CONFIG.gstin ? 39 : 34) : (COMPANY_CONFIG.gstin ? 27 : 23);
    doc.line(ml, headerEnd, pw - mr, headerEnd);

    let y = headerEnd + (isA4 ? 5 : 4);
    const lineH = isA4 ? 5 : 4;

    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.setFontSize(isA4 ? 9 : 7);

    // Bill info
    doc.setFont('helvetica', 'bold');
    doc.text('Bill No:', ml, y);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.invoice_number, ml + (isA4 ? 18 : 14), y);
    doc.setFont('helvetica', 'bold');
    doc.text('Date:', pw - mr, y, { align: 'right' });
    y += lineH;
    doc.setFont('helvetica', 'normal');
    doc.text(new Date(invoice.created_at).toLocaleDateString('en-IN') + ' ' + new Date(invoice.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), pw - mr, y, { align: 'right' });
    y += lineH;
    doc.setFont('helvetica', 'bold');
    doc.text('Customer:', ml, y);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.customer_name, ml + (isA4 ? 22 : 16), y);
    y += lineH;
    doc.setFont('helvetica', 'bold');
    doc.text('Mobile:', ml, y);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.customer_mobile, ml + (isA4 ? 18 : 13), y);

    if (invoice.customer_address) {
      y += lineH;
      doc.setFont('helvetica', 'bold');
      doc.text('Address:', ml, y);
      doc.setFont('helvetica', 'normal');
      const addrLines = doc.splitTextToSize(invoice.customer_address, usableW - (isA4 ? 22 : 16));
      doc.text(addrLines, ml + (isA4 ? 22 : 16), y);
      y += (addrLines.length - 1) * lineH;
    }

    y += 3;
    doc.line(ml, y, pw - mr, y);
    y += 4;

    // Items table
    const colW = isA4
      ? [usableW * 0.38, usableW * 0.18, usableW * 0.20, usableW * 0.24]
      : [usableW * 0.35, usableW * 0.18, usableW * 0.20, usableW * 0.27];

    autoTable(doc, {
      startY: y,
      margin: { left: ml, right: mr },
      head: [['Item', 'Weight', 'Rate/kg', 'Amount']],
      body: items.map((it) => [
        it.particular,
        String(it.weight_kg) + (it.particular.includes('nos') ? ' nos' : ' kg'),
        'Rs.' + Number(it.rate_per_kg).toFixed(2),
        'Rs.' + Number(it.subtotal).toFixed(2),
      ]),
      columnStyles: {
        0: { cellWidth: colW[0], halign: 'left', overflow: 'linebreak' },
        1: { cellWidth: colW[1], halign: 'right' },
        2: { cellWidth: colW[2], halign: 'right' },
        3: { cellWidth: colW[3], halign: 'right' },
      },
      headStyles: {
        fillColor: [34, 197, 94],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: isA4 ? 9 : 7,
        halign: 'center',
        cellPadding: isA4 ? 3 : 1.5,
      },
      bodyStyles: {
        fontSize: isA4 ? 9 : 7,
        textColor: [30, 30, 30],
        cellPadding: isA4 ? 2.5 : 1.5,
      },
      alternateRowStyles: { fillColor: [248, 250, 248] },
      tableLineColor: [220, 220, 220],
      tableLineWidth: 0.3,
    });

    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY || y + 20;
    let ty = finalY + (isA4 ? 5 : 4);
    const summaryLeft = isA4 ? pw - mr - 70 : ml;
    const summaryRight = pw - mr;
    const rowH = isA4 ? 5 : 4;

    // Summary
    doc.setFontSize(isA4 ? 9 : 7);
    doc.setFont('helvetica', 'normal');

    const summaryRows: [string, string][] = [
      ['Total Weight', invoice.total_weight_kg + ' kg'],
      ['Subtotal', 'Rs.' + Number(invoice.subtotal).toFixed(2)],
    ];
    if (invoice.transport_charge > 0) summaryRows.push(['Transport', 'Rs.' + Number(invoice.transport_charge).toFixed(2)]);
    if (invoice.extra_charge > 0) summaryRows.push(['Extra Charge', 'Rs.' + Number(invoice.extra_charge).toFixed(2)]);
    if (invoice.discount > 0) summaryRows.push(['Discount', '-Rs.' + Number(invoice.discount).toFixed(2)]);

    summaryRows.forEach(([label, value]) => {
      doc.setTextColor(100, 100, 100);
      doc.text(label + ':', summaryLeft, ty);
      doc.setTextColor(30, 30, 30);
      doc.text(value, summaryRight, ty, { align: 'right' });
      ty += rowH;
    });

    doc.setDrawColor(34, 197, 94);
    doc.setLineWidth(0.5);
    doc.line(summaryLeft, ty, summaryRight, ty);
    ty += rowH;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isA4 ? 11 : 9);
    doc.setTextColor(15, 100, 50);
    doc.text('GRAND TOTAL', summaryLeft, ty);
    doc.text('Rs.' + Number(invoice.total_amount).toFixed(2), summaryRight, ty, { align: 'right' });

    ty += isA4 ? 10 : 8;

    // QR Code
    try {
      const qrDataUrl = await QRCode.toDataURL(COMPANY_CONFIG.bookingUrl, { width: isA4 ? 200 : 120, margin: 1 });
      const qrSize = isA4 ? 28 : 18;
      const qrX = isA4 ? ml : (pw - qrSize) / 2;
      doc.addImage(qrDataUrl, 'PNG', qrX, ty, qrSize, qrSize);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(isA4 ? 8 : 6.5);
      doc.setTextColor(34, 197, 94);
      if (isA4) {
        doc.text(COMPANY_CONFIG.bookingQRCaption, qrX + qrSize + 4, ty + 8);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(100, 100, 100);
        doc.text('Scan to book your next scrap pickup', qrX + qrSize + 4, ty + 13);
        doc.text('or visit: ' + COMPANY_CONFIG.bookingUrl, qrX + qrSize + 4, ty + 18);
      } else {
        doc.text(COMPANY_CONFIG.bookingQRCaption, pw / 2, ty + qrSize + 4, { align: 'center' });
      }
      ty += qrSize + (isA4 ? 6 : 10);
    } catch {
      // QR failed silently
    }

    // Note
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(isA4 ? 7 : 6);
    doc.setTextColor(150, 150, 150);
    const noteLines = doc.splitTextToSize('Note: Rates fluctuate daily based on market prices and other factors.', usableW);
    doc.text(noteLines, ml, ty);
    ty += noteLines.length * 4 + 3;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isA4 ? 8 : 7);
    doc.setTextColor(34, 197, 94);
    doc.text('Thank you for choosing ' + COMPANY_CONFIG.name + '!', pw / 2, ty, { align: 'center' });

    doc.save(invoice.invoice_number + (thermalMode ? '-thermal' : '-A4') + '.pdf');
  }

 async function waitForBillImages(element: HTMLElement) {
  const images = Array.from(element.querySelectorAll('img'));

  await Promise.all(
    images.map(async (image) => {
      if (image.complete) {
        try {
          await image.decode();
        } catch {
          // The image may already be usable even when decode rejects.
        }

        return;
      }

      await new Promise<void>((resolve) => {
        image.onload = () => resolve();
        image.onerror = () => resolve();
      });
    }),
  );
}

async function downloadPhoto() {
  if (!invoice || !billRef.current) return;

  await waitForBillImages(billRef.current);

  const html2canvas = (await import('html2canvas')).default;

  const canvas = await html2canvas(billRef.current, {
    scale: 3,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
    width: billRef.current.scrollWidth,
    height: billRef.current.scrollHeight,
  });

  const link = document.createElement('a');
  link.download = invoice.invoice_number + '-thermal-bill.png';
  link.href = canvas.toDataURL('image/png', 1);
  link.click();
}

 async function sharePhotoWhatsApp() {
  if (!invoice || !billRef.current) return;

  await waitForBillImages(billRef.current);

  const html2canvas = (await import('html2canvas')).default;

  const canvas = await html2canvas(billRef.current, {
    scale: 3,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
    width: billRef.current.scrollWidth,
    height: billRef.current.scrollHeight,
  });

  canvas.toBlob(
    async (blob) => {
      if (!blob) return;

      const file = new File(
        [blob],
        invoice.invoice_number + '-thermal-bill.png',
        { type: 'image/png' },
      );

      try {
        if (
          navigator.share &&
          navigator.canShare?.({ files: [file] })
        ) {
          await navigator.share({
            files: [file],
            title: 'Bill from Angel Waste Paper Mart',
            text:
              'Bill No: ' +
              invoice.invoice_number +
              '\nTotal: Rs.' +
              Number(invoice.total_amount).toFixed(2),
          });

          return;
        }
      } catch (error) {
        console.error('Sharing was cancelled or failed:', error);
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = invoice.invoice_number + '-thermal-bill.png';
      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    'image/png',
    1,
  );
}

  function sendOnWhatsApp() {
    if (!invoice) return;
    const target = useSameNumber ? invoice.customer_mobile : sendMobile;
    if (!target || target.length < 10) return;
    const caption = 'Hello ' + invoice.customer_name + ', here is your bill from Angel Waste Paper Mart.\n\nBill No: ' + invoice.invoice_number + '\nDate: ' + new Date(invoice.created_at).toLocaleDateString('en-IN') + '\nTotal Weight: ' + invoice.total_weight_kg + ' kg\nGrand Total: Rs.' + Number(invoice.total_amount).toFixed(2) + '\n\nThank you!\nNote: Rates vary daily based on market conditions.';
    window.open('https://wa.me/91' + target + '?text=' + encodeURIComponent(caption), '_blank');
  }

  function sendOnEmail() {
    if (!invoice || !sendEmail) return;
    const subject = 'Your Bill - ' + invoice.invoice_number + ' - Angel Waste Paper Mart';
    const body = 'Hello ' + invoice.customer_name + ',\n\nBill No: ' + invoice.invoice_number + '\nDate: ' + new Date(invoice.created_at).toLocaleString('en-IN') + '\nTotal: Rs.' + Number(invoice.total_amount).toFixed(2) + '\n\nNote: Rates fluctuate daily.\n\nRegards,\nAngel Waste Paper Mart';
    window.location.href = 'mailto:' + sendEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  if (loading) return <div className="text-gray-400 p-4">Loading...</div>;
  if (!invoice) return <div className="text-gray-400 p-4">Invoice not found</div>;

  return (
    <div className="max-w-2xl w-full">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-4 print:hidden">
        <Link href="/admin/billing" className="text-green-600 text-sm font-medium">‹ All Bills</Link>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button onClick={() => setThermalMode(false)} className={'px-3 py-1 rounded-md text-xs font-medium ' + (!thermalMode ? 'bg-white shadow text-gray-900' : 'text-gray-500')}>A4</button>
            <button onClick={() => setThermalMode(true)} className={'px-3 py-1 rounded-md text-xs font-medium ' + (thermalMode ? 'bg-white shadow text-gray-900' : 'text-gray-500')}>Thermal</button>
          </div>
          <button onClick={downloadPDF} className="bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-xl">Download PDF</button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 mb-4">
        <div className="flex justify-between items-start mb-5">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-gray-900">Angel Waste Paper Mart</h1>
            <p className="text-gray-500 text-xs">Scrap Dealers &amp; Recyclers</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-gray-900 text-sm">{invoice.invoice_number}</p>
            <p className="text-gray-500 text-xs">{new Date(invoice.created_at).toLocaleDateString('en-IN')}</p>
            <p className="text-gray-400 text-xs">{new Date(invoice.created_at).toLocaleTimeString('en-IN')}</p>
          </div>
        </div>

        <div className="mb-4 pb-3 border-b border-gray-100">
          <p className="text-xs text-gray-400 mb-1">Bill To</p>
          <p className="font-semibold text-gray-900 text-sm">{invoice.customer_name}</p>
          <p className="text-gray-600 text-sm">{invoice.customer_mobile}</p>
          {invoice.customer_address && <p className="text-gray-500 text-xs">{invoice.customer_address}</p>}
        </div>

        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full text-sm min-w-[300px] px-4">
            <thead className="border-b border-gray-200 text-left">
              <tr>
                <th className="pb-2 text-gray-500 font-medium text-xs pl-4 sm:pl-0">Item</th>
                <th className="pb-2 text-gray-500 font-medium text-xs text-right">Wt</th>
                <th className="pb-2 text-gray-500 font-medium text-xs text-right">Rate</th>
                <th className="pb-2 text-gray-500 font-medium text-xs text-right pr-4 sm:pr-0">Amt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="py-2 text-gray-800 text-xs pl-4 sm:pl-0">{it.particular}</td>
                  <td className="py-2 text-gray-600 text-xs text-right">{it.weight_kg}</td>
                  <td className="py-2 text-gray-600 text-xs text-right">Rs.{it.rate_per_kg}</td>
                  <td className="py-2 font-medium text-xs text-right pr-4 sm:pr-0">Rs.{Number(it.subtotal).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end mt-4">
          <div className="w-full sm:w-56 space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-gray-500 text-xs">Subtotal</span><span className="text-xs">Rs.{Number(invoice.subtotal).toFixed(2)}</span></div>
            {invoice.transport_charge > 0 && <div className="flex justify-between"><span className="text-gray-500 text-xs">Transport</span><span className="text-xs">Rs.{Number(invoice.transport_charge).toFixed(2)}</span></div>}
            {invoice.extra_charge > 0 && <div className="flex justify-between"><span className="text-gray-500 text-xs">Extra</span><span className="text-xs">Rs.{Number(invoice.extra_charge).toFixed(2)}</span></div>}
            {invoice.discount > 0 && <div className="flex justify-between"><span className="text-gray-500 text-xs">Discount</span><span className="text-xs">-Rs.{Number(invoice.discount).toFixed(2)}</span></div>}
            <div className="flex justify-between pt-2 border-t border-gray-200 font-bold">
              <span className="text-sm">Grand Total</span>
              <span className="text-green-700 text-sm">Rs.{Number(invoice.total_amount).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-400 mt-4 pt-3 border-t border-gray-100">
          Note: Rates fluctuate daily based on market prices and other factors.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 print:hidden">
        <h2 className="font-semibold text-gray-900 mb-4 text-sm">Send Bill to Customer</h2>


<div className="flex flex-wrap gap-2 mt-3">
              <button onClick={downloadPhoto} className="flex-1 border border-gray-300 text-gray-700 font-medium py-2.5 rounded-xl text-sm">📷 Save as Photo</button>
              <button onClick={sharePhotoWhatsApp} className="flex-1 bg-green-600 text-white font-medium py-2.5 rounded-xl text-sm">📤 Share Photo</button>
            </div>


        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 mb-2">WhatsApp</p>
          <label className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <input type="checkbox" checked={useSameNumber} onChange={(e) => setUseSameNumber(e.target.checked)} />
            Use bill number ({invoice.customer_mobile})
          </label>
          {!useSameNumber && (
            <input type="tel" placeholder="Enter WhatsApp number" value={sendMobile} onChange={(e) => setSendMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} className="border border-gray-300 rounded-xl p-3 text-base w-full mb-2" />
          )}
          <div className="flex gap-2">
            <button onClick={downloadPDF} className="flex-1 border border-gray-300 text-gray-700 font-medium py-2.5 rounded-xl text-sm">1. Download PDF</button>
            <button onClick={sendOnWhatsApp} className="flex-1 bg-green-600 text-white font-medium py-2.5 rounded-xl text-sm">2. Open WhatsApp</button>
          </div>
          <p className="text-xs text-gray-400 mt-1">Download PDF first, then attach it in WhatsApp.</p>
        </div>

        <div className="pt-3 border-t border-gray-100">
          <p className="text-sm font-medium text-gray-700 mb-2">Email</p>
          <input type="email" placeholder="customer@email.com" value={sendEmail} onChange={(e) => setSendEmail(e.target.value)} className="border border-gray-300 rounded-xl p-3 text-base w-full mb-2" />
          <div className="flex gap-2">
            <button onClick={downloadPDF} className="flex-1 border border-gray-300 text-gray-700 font-medium py-2.5 rounded-xl text-sm">1. Download PDF</button>
            <button onClick={sendOnEmail} className="flex-1 bg-gray-900 text-white font-medium py-2.5 rounded-xl text-sm">2. Open Email</button>
          </div>
        </div>
      </div>



<div style={{ position: 'absolute', left: '-9999px', top: 0, width: '420px' }}>
        <div ref={billRef} style={{ background: '#fff', padding: '28px 24px', fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif', width: '420px' }}>
          <div
  style={{
    textAlign: 'center',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px dashed #000000',
  }}
>
  <h2
    style={{
      fontSize: '18px',
      fontWeight: 800,
      color: '#000000',
      margin: '0 0 4px',
      textTransform: 'uppercase',
    }}
  >
    Angel Waste Paper Mart
  </h2>

  <p
    style={{
      fontSize: '11px',
      color: '#000000',
      margin: '0 0 2px',
    }}
  >
    Scrap Dealers &amp; Recyclers
  </p>

  <p
    style={{
      fontSize: '10px',
      color: '#000000',
      margin: 0,
    }}
  >
    Customer Receipt
  </p>
</div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <p style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 2px' }}>Bill To</p>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 2px' }}>{invoice.customer_name}</p>
              <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>{invoice.customer_mobile}</p>
              {invoice.customer_address && <p style={{ fontSize: '11px', color: '#94a3b8', margin: '2px 0 0', maxWidth: '180px' }}>{invoice.customer_address}</p>}
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 2px' }}>Bill No</p>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#0284c7', margin: '0 0 4px' }}>{invoice.invoice_number}</p>
              <p style={{ fontSize: '11px', color: '#64748b', margin: '0 0 2px' }}>{new Date(invoice.created_at).toLocaleDateString('en-IN')}</p>
              <p style={{ fontSize: '10px', color: '#94a3b8', margin: 0 }}>{new Date(invoice.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>

          <div style={{ background: '#f8fafc', borderRadius: '12px', overflow: 'hidden', marginBottom: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 0.8fr 0.8fr 0.9fr', padding: '8px 12px', background: 'linear-gradient(135deg,#0ea5e9,#0284c7)' }}>
              {['Item', 'Weight', 'Rate', 'Amount'].map((h) => (
                <span key={h} style={{ fontSize: '10px', fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</span>
              ))}
            </div>
            {items.map((it, i) => (
              <div key={it.id} style={{ display: 'grid', gridTemplateColumns: '1.8fr 0.8fr 0.8fr 0.9fr', padding: '9px 12px', background: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '12px', color: '#1e293b', fontWeight: 500 }}>{it.particular}</span>
                <span style={{ fontSize: '12px', color: '#475569' }}>{it.weight_kg}kg</span>
                <span style={{ fontSize: '12px', color: '#475569' }}>Rs.{it.rate_per_kg}</span>
                <span style={{ fontSize: '12px', color: '#0f172a', fontWeight: 600 }}>Rs.{Number(it.subtotal).toFixed(0)}</span>
              </div>
            ))}
          </div>

          <div style={{ background: '#f0f9ff', borderRadius: '12px', padding: '14px 16px', marginBottom: '16px' }}>
            {[
              { label: 'Subtotal', value: 'Rs.' + Number(invoice.subtotal).toFixed(2) },
              ...(invoice.transport_charge > 0 ? [{ label: 'Transport', value: 'Rs.' + Number(invoice.transport_charge).toFixed(2) }] : []),
              ...(invoice.extra_charge > 0 ? [{ label: 'Extra Charge', value: 'Rs.' + Number(invoice.extra_charge).toFixed(2) }] : []),
              ...(invoice.discount > 0 ? [{ label: 'Discount', value: '-Rs.' + Number(invoice.discount).toFixed(2) }] : []),
              { label: 'Total Weight', value: invoice.total_weight_kg + ' kg' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}>
                <span style={{ color: '#64748b' }}>{label}</span>
                <span style={{ color: '#1e293b', fontWeight: 500 }}>{value}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', borderTop: '2px solid #bae6fd', marginTop: '6px' }}>
              <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>GRAND TOTAL</span>
              <span style={{ fontSize: '15px', fontWeight: 800, color: '#0284c7' }}>Rs.{Number(invoice.total_amount).toFixed(2)}</span>
            </div>
          </div>


          {bookingQrUrl && (
  <div
    style={{
      textAlign: 'center',
      padding: '14px 0',
      marginBottom: '12px',
      borderTop: '1px dashed #000000',
      borderBottom: '1px dashed #000000',
    }}
  >
    <img
      src={bookingQrUrl}
      alt="Book next scrap pickup"
      width={120}
      height={120}
      style={{
        width: '120px',
        height: '120px',
        display: 'block',
        margin: '0 auto 8px',
      }}
    />

    <p
      style={{
        fontSize: '12px',
        fontWeight: 700,
        color: '#000000',
        margin: '0 0 4px',
      }}
    >
      Scan to Book Your Next Pickup
    </p>

    <p
      style={{
        fontSize: '9px',
        color: '#000000',
        margin: 0,
        overflowWrap: 'anywhere',
      }}
    >
      www.angelwastepapermart.in/book
    </p>
  </div>
)}

          <p style={{ fontSize: '9px', color: '#94a3b8', textAlign: 'center', marginBottom: '14px', lineHeight: 1.5 }}>
            Rates fluctuate daily based on market prices and other factors.
          </p>

          <div style={{ textAlign: 'center', paddingTop: '14px', borderTop: '2px dashed #e2e8f0' }}>
            <p style={{ fontSize: '12px', fontWeight: 700, color: '#22c55e', margin: '0 0 4px' }}>Thank you for choosing us! ♻️</p>
            <p style={{ fontSize: '10px', color: '#94a3b8', margin: 0 }}>Angel Waste Paper Mart</p>
          </div>
        </div>
      </div>


    </div>
  );
}