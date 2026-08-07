import React, { useState, useEffect } from 'react';
import { Client } from '../types';

interface EditClientModalProps {
  client: Client;
  onClose: () => void;
  onSave: (client: Client) => Promise<void>;
  uniqueCrms: string[];
}

const EditClientModal: React.FC<EditClientModalProps> = ({ client, onClose, onSave, uniqueCrms }) => {
  const [formData, setFormData] = useState<Partial<Client>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (client) {
      setFormData({
        crmName: client.crmName || '',
        clientName: client.clientName || '',
        number: client.number || '',
        contactPerson: client.contactPerson || '',
        productName: client.productName || '',
        averageOrderSize: client.averageOrderSize || '',
        orderFrequency: client.orderFrequency || ''
      });
    }
  }, [client]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave({ ...client, ...formData } as Client);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-[#141414] rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col border border-amber-400/10">
        <div className="px-6 py-4 border-b border-amber-400/10 flex justify-between items-center bg-[#1c1c1c]/50">
          <h2 className="text-lg font-black text-amber-50 flex items-center">
            <i className="fa-solid fa-pen-to-square mr-3 text-amber-400"></i>
            Edit Client
          </h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-amber-300 transition-colors"
          >
            <i className="fa-solid fa-times text-xl"></i>
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh]">
          <form id="edit-client-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">CRM NAME *</label>
                <div className="relative">
                  <select
                    required
                    name="crmName"
                    className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm appearance-none cursor-pointer text-amber-50"
                    value={formData.crmName}
                    onChange={handleChange as any}
                  >
                    <option value="" disabled>Select CRM Name</option>
                    {uniqueCrms.map(crm => (
                      <option key={crm} value={crm}>{crm}</option>
                    ))}
                  </select>
                  <i className="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none"></i>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">CLIENT NAME *</label>
                <input 
                  required
                  type="text"
                  name="clientName"
                  className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm text-amber-50"
                  value={formData.clientName || ''}
                  onChange={handleChange}
                  placeholder="e.g. ABC Corp"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">NUMBER *</label>
                <input 
                  required
                  type="text"
                  name="number"
                  className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm text-amber-50"
                  value={formData.number || ''}
                  onChange={handleChange}
                  placeholder="e.g. 9876543210"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">CONTACT PERSON</label>
                <input 
                  type="text"
                  name="contactPerson"
                  className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm text-amber-50"
                  value={formData.contactPerson || ''}
                  onChange={handleChange}
                  placeholder="e.g. John Doe"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">PRODUCT NAME</label>
                <input 
                  type="text"
                  name="productName"
                  className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm text-amber-50"
                  value={formData.productName || ''}
                  onChange={handleChange}
                  placeholder="e.g. Software License"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">AVERAGE ORDER SIZE</label>
                <input 
                  type="text"
                  name="averageOrderSize"
                  className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm text-amber-50"
                  value={formData.averageOrderSize || ''}
                  onChange={handleChange}
                  placeholder="e.g. 5000"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-400 mb-1">ORDER FREQUENCY IN DAYS</label>
                <input 
                  type="text"
                  name="orderFrequency"
                  className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm text-amber-50"
                  value={formData.orderFrequency || ''}
                  onChange={handleChange}
                  placeholder="e.g. 30"
                />
              </div>
            </div>
          </form>
        </div>

        <div className="px-6 py-4 bg-[#1c1c1c]/50 border-t border-amber-400/10 flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-bold text-slate-400 hover:bg-white/5 rounded-lg transition-colors text-sm"
            disabled={isSaving}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="edit-client-form"
            disabled={isSaving}
            className="px-6 py-2 bg-linear-to-r from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-[#1c1408] font-bold rounded-lg shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center text-sm"
          >
            {isSaving ? (
              <>
                <div className="h-4 w-4 border-2 border-[#1c1408]/30 border-t-[#1c1408] rounded-full animate-spin mr-2"></div>
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditClientModal;
