import React, { useState } from 'react';
import { Clock, CreditCard as Edit2, Trash2, Pill, Droplets, Syringe, Calendar, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import { useMedicineContext } from '../context/MedicineContext';
import { useToast } from '../context/ToastContext';
import { Medicine } from '../types';
import AddMedicineModal from './AddMedicineModal';
import { format, parseISO } from 'date-fns';

const getMedicineIcon = (type: string) => {
  switch (type) {
    case 'tablet':
    case 'capsule':
      return <Pill className="w-5 h-5" />;
    case 'syrup':
      return <Droplets className="w-5 h-5" />;
    case 'injection':
      return <Syringe className="w-5 h-5" />;
    default:
      return <Pill className="w-5 h-5" />;
  }
};

const DeleteConfirmDialog: React.FC<{
  medicine: Medicine;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ medicine, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-sm w-full shadow-2xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5 text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Delete Medicine</h3>
      </div>
      <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
        Are you sure you want to delete <span className="font-semibold text-gray-900 dark:text-white">{medicine.name}</span>? This will also remove all associated reminder logs and cannot be undone.
      </p>
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 px-4 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-colors font-medium text-sm"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors font-medium text-sm shadow-sm"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
);

const MedicineCard: React.FC<{
  medicine: Medicine;
  onEdit: (m: Medicine) => void;
}> = ({ medicine, onEdit }) => {
  const { deleteMedicine, toggleMedicineActive } = useMedicineContext();
  const { showToast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = async () => {
    await deleteMedicine(medicine.id);
    showToast(`${medicine.name} deleted`, 'success');
    setConfirmDelete(false);
  };

  const handleToggle = async () => {
    await toggleMedicineActive(medicine.id);
    showToast(
      medicine.active
        ? `${medicine.name} removed from calendar`
        : `${medicine.name} added to calendar`,
      'success'
    );
  };

  return (
    <>
      <div
        className={`bg-white dark:bg-gray-900 rounded-2xl shadow-sm border transition-all duration-200 overflow-hidden ${
          medicine.active
            ? 'border-gray-100 dark:border-gray-800'
            : 'border-gray-100 dark:border-gray-800 opacity-70'
        }`}
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: medicine.color }} />
        <div className="p-5">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${medicine.color}20`, color: medicine.color }}
              >
                {getMedicineIcon(medicine.type)}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white leading-tight">{medicine.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{medicine.dosage} &bull; {medicine.type}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit(medicine)}
                className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                title="Edit"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setConfirmDelete(true)}
                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setExpanded(e => !e)}
                className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <span
              className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full"
              style={{ backgroundColor: `${medicine.color}18`, color: medicine.color }}
            >
              <Clock className="w-3 h-3" />
              {medicine.times.join(', ')}
            </span>
            <span className="inline-flex text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 capitalize">
              {medicine.frequency === 'alternate' ? 'Every 2 days' : medicine.frequency}
            </span>
          </div>

          {expanded && (
            <div className="mt-4 pt-4 border-t border-gray-50 dark:border-gray-800 space-y-2.5">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0" />
                <span>
                  {format(parseISO(medicine.startDate), 'MMM d, yyyy')}
                  {medicine.endDate ? ` - ${format(parseISO(medicine.endDate), 'MMM d, yyyy')}` : ' (ongoing)'}
                </span>
              </div>
              {medicine.notes && (
                <p className="text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2">
                  {medicine.notes}
                </p>
              )}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between pt-3 border-t border-gray-50 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full transition-colors ${medicine.active ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`} />
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {medicine.active ? 'Tracked in calendar' : 'Not tracked'}
              </span>
            </div>
            <button
              onClick={handleToggle}
              className={`medicine-toggle relative w-11 h-6 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                medicine.active
                  ? 'bg-emerald-500 dark:bg-emerald-500 focus:ring-emerald-500 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-900'
                  : 'bg-gray-300 dark:bg-gray-700 focus:ring-gray-400 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-900'
              }`}
            >
              <span
                className={`medicine-toggle-thumb absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 ${
                  medicine.active ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {confirmDelete && (
        <DeleteConfirmDialog
          medicine={medicine}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  );
};

const MedicineList: React.FC = () => {
  const { medicines, loading } = useMedicineContext();
  const [editingMedicine, setEditingMedicine] = useState<Medicine | undefined>();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-5 animate-pulse">
            <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded mb-4" />
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-gray-700" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-1/2" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (medicines.length === 0) {
    return (
      <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
        <div className="w-16 h-16 bg-blue-50 dark:bg-blue-950 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Pill className="w-8 h-8 text-blue-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No medicines yet</h3>
        <p className="text-gray-400 dark:text-gray-500 text-sm">Add your first medicine to start tracking</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {medicines.map((medicine) => (
          <MedicineCard
            key={medicine.id}
            medicine={medicine}
            onEdit={setEditingMedicine}
          />
        ))}
      </div>

      <AddMedicineModal
        isOpen={!!editingMedicine}
        onClose={() => setEditingMedicine(undefined)}
        editMedicine={editingMedicine}
      />
    </>
  );
};

export default MedicineList;
