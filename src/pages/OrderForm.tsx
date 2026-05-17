import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { Order, Measurements, StylePreferences } from '../types';
import { saveOrder, fetchOrderById } from '../lib/store';
import { useLanguage } from '../contexts/LanguageContext';
import { Save, ChevronLeft } from 'lucide-react';

export function OrderForm() {
  const { id } = useParams<{id: string}>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!id);
  const [createdAt, setCreatedAt] = useState(Date.now());

  const [personal, setPersonal] = useState({ name: '', phone: '', address: '' });
  const [measurements, setMeasurements] = useState<Measurements>({
    length: '', width: '', shoulder: '', sleeves: '', chest: '',
    shalwar: '', painsa: '', munda: '', side: '', cuffMeasurement: '', collarMeasurement: ''
  });
  const [style, setStyle] = useState<StylePreferences>({
    collar: 'Collar', daman: 'Round', cuff: 'None', patti: 'Standard', pockets: 'None'
  });
  const [payment, setPayment] = useState({ totalAmount: '', advancePaid: '', dueDate: new Date().toISOString().split('T')[0] });
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<Order['status']>('pending');

  useEffect(() => {
    if (id) {
      fetchOrderById(id).then(order => {
        if (order) {
          setPersonal({ name: order.customerName, phone: order.customerPhone, address: order.customerAddress });
          setMeasurements(order.measurements);
          setStyle(order.style);
          setNotes(order.notes);
          setPayment({ totalAmount: String(order.totalAmount), advancePaid: String(order.advancePaid), dueDate: order.dueDate });
          setStatus(order.status || 'pending');
          setCreatedAt(order.createdAt);
        }
        setInitialLoading(false);
      });
    }
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const newOrder: Order = {
      id: id || uuidv4(),
      customerName: personal.name,
      customerPhone: personal.phone,
      customerAddress: personal.address,
      measurements,
      style,
      notes,
      totalAmount: Number(payment.totalAmount) || 0,
      advancePaid: Number(payment.advancePaid) || 0,
      dueDate: payment.dueDate,
      status: status,
      createdAt: createdAt
    };
    await saveOrder(newOrder);
    setLoading(false);
    navigate('/orders');
  };

  const MField = ({ labelKey, field }: { labelKey: string, field: keyof Measurements }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{t(labelKey)}</label>
      <input 
        type="text" required
        value={measurements[field]} onChange={e => setMeasurements({...measurements, [field]: e.target.value})}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
      />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center text-xl font-bold">
          <Link to="/orders" className="p-2 mr-2 hover:bg-gray-200 rounded-full transition-colors"><ChevronLeft size={24} /></Link>
          {id ? t('form.edit') : t('form.new')}
        </div>
      </div>

      {initialLoading ? (
        <div className="p-12 text-center text-gray-500">Loading details...</div>
      ) : (
      <form onSubmit={handleSave} className="space-y-8">
        
        {/* Personal Info */}
        <section className="bg-white p-6 md:p-8 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 pb-2 border-b">{t('form.personal')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.name')}</label>
              <input type="text" required value={personal.name} onChange={e => setPersonal({...personal, name: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.phone')}</label>
              <input type="tel" required value={personal.phone} onChange={e => setPersonal({...personal, phone: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.address_label')}</label>
              <input type="text" value={personal.address} onChange={e => setPersonal({...personal, address: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" />
            </div>
          </div>
        </section>

        {/* Measurements */}
        <section className="bg-white p-6 md:p-8 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 pb-2 border-b">{t('form.measurements')}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <MField labelKey="form.length" field="length" />
            <MField labelKey="form.width" field="width" />
            <MField labelKey="form.shoulder" field="shoulder" />
            <MField labelKey="form.sleeves" field="sleeves" />
            <MField labelKey="form.chest" field="chest" />
            <MField labelKey="form.shalwar" field="shalwar" />
            <MField labelKey="form.painsa" field="painsa" />
            <MField labelKey="form.munda" field="munda" />
            <MField labelKey="form.side" field="side" />
            <MField labelKey="form.cuff_meas" field="cuffMeasurement" />
            <MField labelKey="form.collar_meas" field="collarMeasurement" />
          </div>
        </section>

        {/* Styles */}
        <section className="bg-white p-6 md:p-8 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 pb-2 border-b">{t('form.style')}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">{t('form.collar')}</label>
              <select value={style.collar} onChange={e => setStyle({...style, collar: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary text-right" dir="rtl">
                <option>گول کالر</option><option>کٹ کالر</option><option>گول بین</option><option>کٹ بین</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('form.daman')}</label>
              <select value={style.daman} onChange={e => setStyle({...style, daman: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary text-right" dir="rtl">
                <option>گول</option><option>چورس</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('form.cuff')}</label>
              <select value={style.cuff} onChange={e => setStyle({...style, cuff: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary text-right" dir="rtl">
                <option>سادہ کف</option><option>کٹ کف</option><option>گول کف</option><option>سادہ آستین</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('form.patti')}</label>
              <select value={style.patti} onChange={e => setStyle({...style, patti: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary text-right" dir="rtl">
                <option>سادہ</option><option>گم (Hidden)</option><option>ڈیزائنر</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('form.pockets')}</label>
              <select value={style.pockets} onChange={e => setStyle({...style, pockets: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary text-right" dir="rtl">
                <option>کوئی نہیں</option><option>سامنے (1)</option><option>سائیڈ (2)</option><option>دونوں (3)</option>
              </select>
            </div>
          </div>
          
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.notes')}</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" placeholder={t('form.notes_placeholder')}></textarea>
          </div>
        </section>

        {/* Payment */}
        <section className="bg-white p-6 md:p-8 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 pb-2 border-b">{t('form.payment')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
            <div>
              <label className="block text-sm font-medium mb-1">{t('form.total')}</label>
              <input type="number" required value={payment.totalAmount} onChange={e => setPayment({...payment, totalAmount: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('form.advance')}</label>
              <input type="number" required value={payment.advancePaid} onChange={e => setPayment({...payment, advancePaid: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" />
            </div>
            
            <div className="md:col-span-2 p-4 bg-gray-50 rounded border border-gray-200 flex justify-between">
              <span className="font-semibold text-gray-600">{t('form.balance')}</span>
              <span className="font-bold text-lg">
                RS {Math.max(0, (Number(payment.totalAmount)||0) - (Number(payment.advancePaid)||0))}
              </span>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">{t('form.due')}</label>
              <input type="date" required value={payment.dueDate} onChange={e => setPayment({...payment, dueDate: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" />
            </div>
          </div>
        </section>

        <div className="flex justify-end pt-4 pb-12">
          <button type="submit" disabled={loading} className="bg-primary text-white px-8 py-3 rounded-md font-medium hover:bg-primary-hover transition-colors flex items-center shadow-lg hover:shadow-xl">
            <Save className="w-5 h-5 mr-2" />
            {id ? t('form.update') : t('form.save')}
          </button>
        </div>
      </form>
      )}
    </div>
  );
}
