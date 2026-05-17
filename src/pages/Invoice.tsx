import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchOrderById } from '../lib/store';
import { Order } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { ChevronLeft, Download, Send, Printer } from 'lucide-react';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

export function Invoice() {
  const { id } = useParams<{id: string}>();
  const [order, setOrder] = useState<Order | null>(null);
  const { t, lang } = useLanguage();
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (id) fetchOrderById(id).then(setOrder);
  }, [id]);

  if (!order) return <div className="p-8">Loading order...</div>;

  const handleDownloadPNG = async () => {
    if (!printRef.current) return;
    const dataUrl = await toPng(printRef.current, { cacheBust: true, backgroundColor: '#ffffff' });
    const link = document.createElement('a');
    link.download = `invoice-${order.id.slice(-6)}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleDownloadPDF = async () => {
    if (!printRef.current) return;
    const dataUrl = await toPng(printRef.current, { cacheBust: true, backgroundColor: '#ffffff' });
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'in', format: 'a4' });
    const props = pdf.getImageProperties(dataUrl);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (props.height * pdfWidth) / props.width;
    pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`invoice-${order.id.slice(-6)}.pdf`);
  };

  const handleWhatsAppCustomer = () => {
    const bal = order.totalAmount - order.advancePaid;
    let msg = `🧾 *${t('invoice.title')} - ${t('app.title')}*\n\n`;
    msg += `*${t('form.name')}:* ${order.customerName}\n`;
    msg += `*${t('orders.id')}:* #${order.id.slice(-6).toUpperCase()}\n\n`;
    msg += `*${t('form.payment')}*\n`;
    msg += `${t('form.total')}: RS ${order.totalAmount}\n`;
    msg += `${t('form.advance')}: RS ${order.advancePaid}\n`;
    msg += `${t('form.balance')} RS ${bal}\n\n`;
    msg += `*${t('form.due')}:* ${new Date(order.dueDate).toLocaleDateString()}\n`;
    msg += `Thank you!`;
    
    const phone = order.customerPhone.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleWhatsAppOwner = () => {
    let msg = `📏 *New Measurements - ${order.customerName}*\n`;
    msg += `*Order ID:* #${order.id.slice(-6).toUpperCase()}\n\n`;
    msg += `*Measurements (Inches)*\n`;
    msg += `Length: ${order.measurements.length} | Width: ${order.measurements.width}\n`;
    msg += `Shoulder: ${order.measurements.shoulder} | Sleeves: ${order.measurements.sleeves}\n`;
    msg += `Chest: ${order.measurements.chest} | Shalwar: ${order.measurements.shalwar}\n`;
    msg += `Painsa: ${order.measurements.painsa} | Munda: ${order.measurements.munda}\n`;
    msg += `Side: ${order.measurements.side} | Cuff: ${order.measurements.cuffMeasurement}\n`;
    msg += `Collar: ${order.measurements.collarMeasurement}\n\n`;
    msg += `*Style*\n`;
    msg += `${order.style.collar} | ${order.style.daman} daman | ${order.style.cuff} cuff\n`;
    msg += `${order.style.patti} patti | ${order.style.pockets} pockets\n\n`;
    msg += `*Notes:* ${order.notes || 'None'}`;
    
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print-hide">
        <Link to="/orders" className="flex items-center text-gray-600 hover:text-primary">
          <ChevronLeft size={20} className={lang === 'ur' ? "ml-1 transform rotate-180" : "mr-1"} /> {t('invoice.back')}
        </Link>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto mt-4 sm:mt-0">
          <button onClick={handleWhatsAppCustomer} className="flex-1 sm:flex-none flex items-center justify-center bg-green-500 text-white px-3 py-2 rounded-md hover:bg-green-600 text-sm font-medium">
            <Send className="w-4 h-4 mr-2" /> {t('invoice.send_customer')}
          </button>
          <button onClick={handleWhatsAppOwner} className="flex-1 sm:flex-none flex items-center justify-center bg-teal-600 text-white px-3 py-2 rounded-md hover:bg-teal-700 text-sm font-medium">
            <Send className="w-4 h-4 mr-2" /> {t('invoice.send_owner')}
          </button>
          <button onClick={handleDownloadPNG} className="flex-1 sm:flex-none flex items-center justify-center bg-white border border-gray-300 px-3 py-2 rounded-md hover:bg-gray-50 text-sm font-medium">
            <Download className="w-4 h-4 mr-2" /> {t('invoice.image')}
          </button>
          <button onClick={handleDownloadPDF} className="flex-1 sm:flex-none flex items-center justify-center bg-white border border-gray-300 px-3 py-2 rounded-md hover:bg-gray-50 text-sm font-medium">
            <Download className="w-4 h-4 mr-2" /> {t('invoice.pdf')}
          </button>
          <button onClick={() => window.print()} className="flex items-center justify-center bg-primary text-white px-3 py-2 rounded-md hover:bg-primary-hover text-sm font-medium">
            <Printer className="w-4 h-4 sm:mr-0 md:mr-2" />
            <span className="hidden md:inline">{t('invoice.print')}</span>
          </button>
        </div>
      </div>

      {/* Printable Area - standard US Letter / A4 proportion wrapper */}
      <div className="bg-gray-200 p-2 sm:p-8 rounded-lg overflow-x-auto print-hide" dir={lang === 'ur' ? 'rtl' : 'ltr'}>
        <div 
          ref={printRef}
          className="bg-white mx-auto shadow-sm print:shadow-none print:m-0"
          style={{ width: '210mm', minHeight: '297mm', padding: '12mm' }} // A4 dimensions
        >
          {/* Header */}
          <div className="border-b-2 border-primary pb-6 mb-6 flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-black tracking-tighter uppercase text-primary">{t('app.title')}</h1>
              <p className="text-gray-800 font-bold mt-1 text-sm uppercase tracking-widest">Proprietor: Fazal Mansoor</p>
              <p className="text-gray-500 font-medium text-xs mt-1">{t('address')}</p>
            </div>
            <div className={`text-${lang === 'ur' ? 'left' : 'right'}`}>
              <h2 className="text-2xl font-bold text-gray-300 mb-1">{t('invoice.title')}</h2>
              <p className="text-sm font-mono text-gray-500">#{String(order.invoiceNumber || 1).padStart(4, '0')}</p>
              <p className="text-sm text-gray-500 mt-1">{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-12 mb-8 text-sm">
            <div>
              <h3 className="font-bold text-gray-400 mb-2 uppercase text-xs tracking-wider">{t('invoice.billed_to')}</h3>
              <p className="font-bold text-lg mb-1">{order.customerName}</p>
              <p className="text-gray-600">{order.customerPhone}</p>
              <p className="text-gray-600">{order.customerAddress || '-'}</p>
            </div>
            <div className={`text-${lang === 'ur' ? 'left' : 'right'}`}>
              <h3 className="font-bold text-gray-400 mb-2 uppercase text-xs tracking-wider">{t('invoice.delivery')}</h3>
              <p className="font-bold text-lg mb-1 text-gray-900">{t('invoice.due')}: {new Date(order.dueDate).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="border-t border-b border-gray-200 py-6 mb-6">
            <h3 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-wider">{t('invoice.measurements')}</h3>
            <div className="grid grid-cols-3 gap-y-4 gap-x-8 text-sm text-gray-800">
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.length')}</span> <strong className="font-mono">{order.measurements.length || '-'}</strong></div>
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.width')}</span> <strong className="font-mono">{order.measurements.width || '-'}</strong></div>
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.shoulder')}</span> <strong className="font-mono">{order.measurements.shoulder || '-'}</strong></div>
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.sleeves')}</span> <strong className="font-mono">{order.measurements.sleeves || '-'}</strong></div>
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.chest')}</span> <strong className="font-mono">{order.measurements.chest || '-'}</strong></div>
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.shalwar')}</span> <strong className="font-mono">{order.measurements.shalwar || '-'}</strong></div>
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.painsa')}</span> <strong className="font-mono">{order.measurements.painsa || '-'}</strong></div>
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.munda')}</span> <strong className="font-mono">{order.measurements.munda || '-'}</strong></div>
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.side')}</span> <strong className="font-mono">{order.measurements.side || '-'}</strong></div>
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.cuff_meas')}</span> <strong className="font-mono">{order.measurements.cuffMeasurement || '-'}</strong></div>
              <div className="flex justify-between border-b border-gray-100 pb-1"><span>{t('form.collar_meas')}</span> <strong className="font-mono">{order.measurements.collarMeasurement || '-'}</strong></div>
            </div>
          </div>

          <div className="border-b border-gray-200 pb-6 mb-8">
            <h3 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-wider">{t('invoice.style_details')}</h3>
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="bg-gray-100 px-3 py-1 rounded-sm"><span className="text-gray-500 mx-2">{t('form.collar')}:</span><span className="font-medium">{order.style.collar}</span></span>
              <span className="bg-gray-100 px-3 py-1 rounded-sm"><span className="text-gray-500 mx-2">{t('form.daman')}:</span><span className="font-medium">{order.style.daman}</span></span>
              <span className="bg-gray-100 px-3 py-1 rounded-sm"><span className="text-gray-500 mx-2">{t('form.cuff')}:</span><span className="font-medium">{order.style.cuff}</span></span>
              <span className="bg-gray-100 px-3 py-1 rounded-sm"><span className="text-gray-500 mx-2">{t('form.patti')}:</span><span className="font-medium">{order.style.patti}</span></span>
              <span className="bg-gray-100 px-3 py-1 rounded-sm"><span className="text-gray-500 mx-2">{t('form.pockets')}:</span><span className="font-medium">{order.style.pockets}</span></span>
            </div>
          </div>

          {order.notes && (
             <div className="mb-8">
               <h3 className="font-bold text-gray-900 mb-2 uppercase text-xs tracking-wider">{t('invoice.notes')}</h3>
               <p className="text-sm bg-gray-50 p-4 border border-gray-100 text-gray-700 whitespace-pre-wrap rounded-sm">{order.notes}</p>
             </div>
          )}

          <div className={`flex justify-${lang === 'ur' ? 'start' : 'end'} gap-12 text-sm pt-4 border-t-2 border-primary`}>
            <div className="w-64 space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>{t('invoice.total_amount')}</span>
                <span className="font-mono font-medium text-gray-900">RS {order.totalAmount}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{t('invoice.advance_paid')}</span>
                <span className="font-mono font-medium text-gray-900">RS {order.advancePaid}</span>
              </div>
              <div className="flex justify-between items-center border-t border-gray-200 pt-3 mt-3">
                <span className="font-bold uppercase tracking-wider text-xs">{t('invoice.remaining_bal')}</span>
                <span className="font-mono font-bold text-xl text-primary">RS {Math.max(0, order.totalAmount - order.advancePaid)}</span>
              </div>
            </div>
          </div>
          
          <div className="mt-16 text-center text-xs text-gray-400">
            <p>{t('invoice.footer')}</p>
          </div>

        </div>
      </div>
      
      {/* Real CSS print version */}
      <div className="print-only">
        {/* We rely on styling above but hide the controls via print-hide and display only the ref content natively */}
      </div>
    </div>
  );
}
