import React from 'react';
import Clock from '../components/Clock';
import Calendar from '../components/Calendar';
import MedicineList from '../components/MedicineList';
import AddMedicineModal from '../components/AddMedicineModal';
import { Pill, TrendingUp, CheckCircle2, Clock as ClockIcon } from 'lucide-react';
import { useMedicineContext } from '../context/MedicineContext';

interface DashboardProps {
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
}

const StatCard = ({
  title,
  value,
  sub,
  icon: Icon,
  iconBg,
  iconColor,
}: {
  title: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
}) => (
  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
      <Icon className={`w-5.5 h-5.5 ${iconColor}`} style={{ width: 22, height: 22 }} />
    </div>
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
      <p className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">{value}</p>
      {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ isAddModalOpen, onCloseAddModal }) => {
  const { medicines, getTodayStats, getAdherenceRate } = useMedicineContext();
  const stats = getTodayStats();
  const adherence = getAdherenceRate();
  const activeMedicines = medicines.filter(m => m.active).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Track and manage your medications</p>
      </div>

      <Clock />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Medicines"
          value={medicines.length}
          sub={`${activeMedicines} active`}
          icon={Pill}
          iconBg="bg-blue-50 dark:bg-blue-950"
          iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title="Today's Doses"
          value={`${stats.completed}/${stats.total}`}
          sub={stats.pending > 0 ? `${stats.pending} remaining` : 'All done!'}
          icon={ClockIcon}
          iconBg="bg-amber-50 dark:bg-amber-950"
          iconColor="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          title="Completed Today"
          value={stats.completed}
          sub="doses taken"
          icon={CheckCircle2}
          iconBg="bg-emerald-50 dark:bg-emerald-950"
          iconColor="text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          title="Adherence Rate"
          value={`${adherence}%`}
          sub="last 30 days"
          icon={TrendingUp}
          iconBg="bg-sky-50 dark:bg-sky-950"
          iconColor="text-sky-600 dark:text-sky-400"
        />
      </div>

      <Calendar />

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Medicines</h2>
          <p className="text-sm text-gray-400 dark:text-gray-500">Toggle to show in calendar</p>
        </div>
        <MedicineList />
      </div>

      <AddMedicineModal
        isOpen={isAddModalOpen}
        onClose={onCloseAddModal}
      />
    </div>
  );
};

export default Dashboard;
