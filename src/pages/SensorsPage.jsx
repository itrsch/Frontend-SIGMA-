import { PageLoading } from '../components/ui/LoadingSpinner';



import { useState, useEffect, useCallback } from 'react';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { useLocation, useSearchParams } from 'react-router-dom';


import { Badge } from '../components/ui/Badge';
import { SensorDetailModal } from '../components/sensors/SensorDetailModal';

import { SensorEditModal } from '../components/sensors/SensorEditModal';

import { SensorExportModal } from '../components/sensors/SensorExportModal';

import { useAuth } from '../hooks/useAuth';
import { hasFeaturePermission } from '../constants/permissions';

import { sensorService } from '../services/sensorService';

import { showSuccessToast, showErrorToast } from '../utils/toast';

import { mapManagedSensors } from '../utils/sensorData';
import { normalizeSensorReading } from '../utils/sensorIdentity';
import { normalizeSeverity } from '../utils/alarmState';

import { CustomSelect } from '../components/ui/CustomSelect';



export const SensorsPage = () => {

  const { role } = useAuth();

  const canExport = hasFeaturePermission(role, 'sensorExport');

  const [exportSensor, setExportSensor] = useState(null);


  const [syncError, setSyncError] = useState('');
  const [isLoadingSensors, setIsLoadingSensors] = useState(true);

  const [sensorsList, setSensorsList] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');

  const [serverSummary, setServerSummary] = useState(null);



  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [highlightedSensorCode, setHighlightedSensorCode] = useState(null);

  const [selectedSensor, setSelectedSensor] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const canEditThreshold = hasFeaturePermission(role, 'sensorThreshold');

  // Gunakan parameter dari notifikasi untuk membuka sensor yang terkait.
  useEffect(() => {
    const targetParam = searchParams.get('sensor') || location.state?.targetSensor;
    if (!targetParam || sensorsList.length === 0) return;

    const lowerTarget = targetParam.toLowerCase();
    const matched = sensorsList.find((s) => {
      const code = (s.sensor_code || '').toLowerCase();
      const name = (s.sensor_name || '').toLowerCase();
      const id = String(s.id || s.sensor_id || '').toLowerCase();
      return code === lowerTarget || name.includes(lowerTarget) || id === lowerTarget;
    });

    if (matched) {
      setHighlightedSensorCode(matched.sensor_code);
      setSelectedSensor(matched);
      setDetailModalOpen(true);

      setTimeout(() => {
        const row = document.getElementById(`sensor-row-${matched.sensor_code}`);
        if (row) {
          row.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 350);

      const timer = setTimeout(() => {
        setHighlightedSensorCode(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [searchParams, location.state, sensorsList]);



  const handleOpenDetail = (sensor) => {

    setSelectedSensor(sensor);

    setDetailModalOpen(true);

  };



  const handleOpenEdit = (sensor) => {

    setSelectedSensor(sensor);

    setEditModalOpen(true);

  };



  const handleSaveSensor = async (updatedSensor) => {
    // Simpan data sebelum perubahan agar tampilan dapat dipulihkan jika penyimpanan gagal.
    const previousSensors = [...sensorsList];

    setSensorsList((prev) =>
      prev.map((s) =>
        s.id === updatedSensor.id || s.sensor_code === updatedSensor.sensor_code
          ? { ...s, ...updatedSensor }
          : s
      )
    );

    try {
      const res = await sensorService.updateSensorThreshold(updatedSensor);
      showSuccessToast(
        res?.message || `Threshold sensor ${updatedSensor.sensor_name} berhasil diperbarui di server.`,
        'Perubahan Berhasil'
      );
      // Muat ulang konfigurasi setelah server menyimpan batas agar tabel memuat nilai akhir.
      await fetchSensors();
    } catch (err) {
      console.error('Gagal memperbarui threshold di backend:', err);
      setSensorsList(previousSensors);
      showErrorToast(
        err?.message || 'Gagal menyimpan perubahan threshold ke server.',
        'Operasi Terkendala'
      );
      throw err;
    }
  };




  const getSensorSvgIcon = (name = '') => {

    const nameLower = name.toLowerCase();

    if (nameLower.includes('suhu') || nameLower.includes('temp')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">

            <path

              strokeLinecap="round"

              strokeLinejoin="round"

              strokeWidth="2"

              d="M14.8 5.5v7.5a4.5 4.5 0 1 1-5.6 0V5.5a2.8 2.8 0 0 1 5.6 0Z"

            />

            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 7.5v6" />

            <circle cx="12" cy="16.5" r="2" fill="currentColor" stroke="none" />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('kelembapan') || nameLower.includes('kelembaban') || nameLower.includes('hum')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="currentColor">

            <path

              fillRule="evenodd"

              clipRule="evenodd"

              d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48zm-3.39 8.85l6.78 6.78a4.8 4.8 0 0 1-6.78-6.78z"

            />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('asap') || nameLower.includes('smoke')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" viewBox="0 -960 960 960" fill="currentColor">

            <path d="m520-68-76-24 16-52q6-24 4-46.5T448-236q-25-38-31.5-78.5T424-400l16-52 76 24-16 52q-8 23-5 47.5t17 44.5q23 38 30.5 80t-6.5 84l-16 52Zm-176 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 23-5 48t17 44q24 36 31 79.5t-7 84.5l-16 52Zm348 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 24-5 47.5t17 44.5q24 38 30.5 80t-6.5 84l-16 52ZM200-760v40h560v-40H200Zm124 120 12 40h288l12-40H324Zm12 120q-26 0-47-15.5T260-576l-20-64h-40q-33 0-56.5-23.5T120-720v-120h720v120q0 33-23.5 56.5T760-640h-40l-26 68q-9 23-29 37.5T620-520H336ZM200-760v40-40Z" />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('pintu') || nameLower.includes('door')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" viewBox="0 -960 960 960" fill="currentColor">

            <path d="M160-80v-720q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v720H160Zm80-80h480v-640H240v640Zm380-260q25 0 42.5-17.5T680-480q0-25-17.5-42.5T620-540q-25 0-42.5 17.5T560-480q0 25 17.5 42.5T620-420ZM240-160v-640 640Z" />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('getaran') || nameLower.includes('vib')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">

            <path

              strokeLinecap="round"

              strokeLinejoin="round"

              strokeWidth="2"

              d="M12 3v18M9 6v12M15 6v12M6 8.5v7M18 8.5v7M3 10.5v3M21 10.5v3"

            />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('kebocoran') || nameLower.includes('bocor') || nameLower.includes('water')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">

            <path

              strokeLinecap="round"

              strokeLinejoin="round"

              strokeWidth="2"

              d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48z"

            />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('gerakan') || nameLower.includes('motion')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="currentColor">

            <path d="M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z" />

          </svg>

        </div>

      );

    }

    return (

      <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">

          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />

        </svg>

      </div>

    );

  };



  const fetchSensors = useCallback(async (signal) => {
    try {
      try {
        const response = await sensorService.getSensorManagement({}, signal);
        if (signal?.aborted) return;
        if (Array.isArray(response?.data)) {
          setServerSummary(response.summary ?? null);
          setSensorsList(mapManagedSensors(response.data, sensorService.mapThresholdsToInfo));
          setSyncError('');
          return;
        }
      } catch (error) {
        if (signal?.aborted) return;
        console.warn('Manajemen sensor tidak tersedia, mencoba data dashboard.', error);
      }

      const readings = await sensorService.getDashboardSensors();
      if (signal?.aborted) return;

      const latestReadings = readings.map((sensor) => normalizeSensorReading(sensor));
      setServerSummary(null);
      setSensorsList((previous) => {
        const byCode = new Map(previous.map((sensor) => [sensor.sensor_code, sensor]));
        return latestReadings.map((sensor) => {
          const existing = byCode.get(sensor.sensor_code);
          return existing ? {
            ...existing,
            sensor_id: sensor.sensor_id ?? existing.sensor_id,
            current_value: sensor.current_value,
            status: sensor.status,
          } : sensor;
        });
      });
      setSyncError('Konfigurasi sensor belum dapat dimuat. Pembacaan dari Dashboard ditampilkan.');
    } catch (error) {
      if (signal?.aborted) return;
      setSyncError('Data sensor gagal diperbarui. Data terakhir ditampilkan jika tersedia.');
      console.warn('Backend sensor belum dapat dihubungi.', error);
    } finally {
      if (!signal?.aborted) setIsLoadingSensors(false);
    }
  }, []);

  useAutoRefresh(fetchSensors, 15_000);

  const detailStatus = detailModalOpen && selectedSensor
    ? sensorsList.find((item) => item.sensor_code === selectedSensor.sensor_code)?.status
    : undefined;



  const totalSensors = serverSummary?.total_sensor ?? sensorsList.length;

  const onlineCount = serverSummary?.online ?? sensorsList.filter((s) => s.status !== 'OFFLINE').length;

  const offlineCount = serverSummary?.offline ?? sensorsList.filter((s) => s.status === 'OFFLINE').length;




  const filteredSensors = sensorsList.filter((item) => {

    const matchesSearch =

      item.sensor_name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||

      item.sensor_code.toLowerCase().includes(searchQuery.trim().toLowerCase());



    const isOnline = item.status !== 'OFFLINE';

    const matchesStatus =

      selectedStatusFilter === 'ALL' ||

      (selectedStatusFilter === 'ONLINE' && isOnline) ||

      selectedStatusFilter === item.status;



    return matchesSearch && matchesStatus;

  });



  return (

    <>

      {isLoadingSensors && !detailModalOpen && !editModalOpen && exportSensor === null && <PageLoading label="Memuat data sensor" />}
      <div className="space-y-4 lg:space-y-6">
        <div className="lg:hidden">
          <h1 className="text-sm font-bold max-lg:text-ui-title">Manajemen Sensor</h1>
          <p className="text-ui-body text-slate-500 dark:text-slate-400">Sistem Monitoring Ruang Server - RS Citra Husada</p>
        </div>

        {syncError && (

          <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">

            {syncError}

          </p>

        )}



            <div className="grid grid-cols-3 gap-1.5 lg:gap-4">
              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex lg:items-center lg:gap-3 lg:rounded-2xl lg:p-4 lg:shadow-none">
                <div className="mb-1.5 size-6 rounded-lg lg:mb-0 lg:size-11 lg:rounded-[14px] bg-[#EFF6FF] dark:bg-blue-950/40 text-[#3478FF] dark:text-blue-400 flex items-center justify-center shrink-0">
                  <svg aria-hidden="true" className="size-4 lg:size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 2v3m4-3v3m4-3v3M2 9h3m-3 4h3m-3 4h3M9 19v3m4-3v3M19 9h3M5 16V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M11 19H8a3 3 0 0 1-3-3" />
                    <path d="M10 15H9V9h6v2" />
                    <path d="m16 13 .4-1h1.2l.4 1 1 .6 1.1-.1.6 1-.7.9v1.2l.7.9-.6 1-1.1-.1-1 .6-.4 1h-1.2l-.4-1-1-.6-1.1.1-.6-1 .7-.9v-1.2l-.7-.9.6-1 1.1.1 1-.6Z" />
                    <circle cx="17" cy="16" r="1.5" />
                  </svg>
                </div>
                <div>
                  <div className="text-ui-meta font-medium uppercase tracking-wide text-[#8CA0BE] dark:text-slate-400">Total Sensor</div>
                  <div className="text-xl leading-6 font-bold text-slate-900 dark:text-white mt-0.5">
                    {totalSensors}
                  </div>
                </div>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex lg:items-center lg:gap-3 lg:rounded-2xl lg:p-4 lg:shadow-none">
                <div className="mb-1.5 size-6 rounded-lg lg:mb-0 lg:size-11 lg:rounded-[14px] border border-emerald-200 dark:border-emerald-800 bg-[#ECFDF5] dark:bg-emerald-950/40 text-[#00AD83] dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <svg aria-hidden="true" className="size-4 lg:size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2.5 8.5a17 17 0 0 1 19 0M5.5 12a12 12 0 0 1 13 0M8.5 15.5a6 6 0 0 1 7 0" />
                    <circle cx="12" cy="19" r=".8" fill="currentColor" stroke="none" />
                  </svg>
                </div>
                <div>
                  <div className="text-ui-meta font-medium uppercase tracking-wide text-[#8CA0BE] dark:text-slate-400">Online</div>
                  <div className="text-xl leading-6 font-bold text-slate-900 lg:text-slate-500 dark:text-slate-300 mt-0.5">
                    {onlineCount}
                  </div>
                </div>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex lg:items-center lg:gap-3 lg:rounded-2xl lg:p-4 lg:shadow-none">
                <div className="mb-1.5 size-6 rounded-lg lg:mb-0 lg:size-11 lg:rounded-[14px] bg-[#E6E0ED] dark:bg-slate-800 text-[#8C8794] dark:text-slate-400 flex items-center justify-center shrink-0">
                  <svg aria-hidden="true" className="size-4 lg:size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m4 20 16-16M2.5 8.5a17 17 0 0 1 13.2-2M19 7a17 17 0 0 1 2.5 1.5M5.5 12a12 12 0 0 1 5.4-1.9M16 10.7a12 12 0 0 1 2.5 1.3M8.5 15.5l.6-.4M13 14.5a6 6 0 0 1 2.5 1" />
                    <circle cx="12" cy="19" r=".8" fill="currentColor" stroke="none" />
                  </svg>
                </div>
                <div>
                  <div className="text-ui-meta font-medium uppercase tracking-wide text-[#8CA0BE] dark:text-slate-400">Offline</div>
                  <div className="text-xl leading-6 font-bold text-slate-900 dark:text-white mt-0.5">
                    {offlineCount}
                  </div>
                </div>
              </div>
            </div>


            <div className="flex flex-col items-stretch justify-between gap-3 lg:flex-row lg:items-center lg:gap-4">


              <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] items-center gap-2 lg:flex lg:flex-wrap lg:gap-3">

                <div className="relative min-w-0 lg:min-w-[200px] lg:max-w-sm lg:flex-1">

                  <input

                    type="search"

                    value={searchQuery}

                    onChange={(e) => setSearchQuery(e.target.value)}

                    placeholder="Cari sensor/sensor ID"

                    className="filter-control filter-border w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 max-lg:text-ui-body"

                  />

                  <svg

                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"

                    fill="none"

                    viewBox="0 0 24 24"

                    stroke="currentColor"

                  >

                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />

                  </svg>

                </div>



                <div className="min-w-0 lg:w-40 lg:shrink-0">
                  <CustomSelect
                    value={selectedStatusFilter}
                placeholder="Pilih status"
                placeholderValues={['ALL']}
                    onChange={setSelectedStatusFilter}
                    menuWidth="w-full"
                    rounded="rounded-xl"
                    className=""
                    options={[
                      { value: 'ALL', label: 'Semua Status' },
                      { value: 'ONLINE', label: 'Online' },
                      { value: 'OFFLINE', label: 'Offline' },
                      { value: 'MAINTENANCE', label: 'Maintenance' },
                    ]}
                  />
                </div>

                <div className={searchQuery || selectedStatusFilter !== 'ALL' ? 'col-span-2 shrink-0' : 'hidden lg:invisible lg:block pointer-events-none shrink-0'}>
                  <button
                    type="button"
                    disabled={!searchQuery && selectedStatusFilter === 'ALL'}
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedStatusFilter('ALL');
                    }}
                    className="toolbar-control px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0  max-lg:text-ui-body"
                  >
                    Reset
                  </button>
                </div>

              </div>



              <div className={canExport ? "flex items-center" : "hidden"}>
                {canExport && (
                  <button
                    type="button"
                    onClick={() => setExportSensor('')}
                    className="toolbar-control px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors inline-flex w-full items-center justify-center gap-2 cursor-pointer lg:w-auto max-lg:text-ui-body"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 14V4m0 0l-3.5 3.5M12 4l3.5 3.5" />
                    </svg>
                    <span>Export Riwayat</span>
                  </button>
                )}
              </div>

            </div>




            <div className="lg:overflow-hidden lg:rounded-2xl lg:border lg:border-slate-200/80 lg:bg-white dark:lg:border-slate-800 dark:lg:bg-slate-900">

              <div className="lg:overflow-x-auto">

                <table aria-label="Daftar sensor" className="block w-full text-left text-xs lg:table max-lg:text-ui-body">

                  <thead className="table-header hidden whitespace-nowrap lg:table-header-group">

                    <tr>

                      <th scope="col" className="px-5 text-center w-12">NO</th>

                      <th scope="col" className="px-5">SENSOR</th>

                      <th scope="col" className="px-5">SENSOR ID</th>

                      <th scope="col" className="px-5 text-center">STATUS</th>

                      <th scope="col" className="px-5 text-center">KONDISI</th>

                      <th scope="col" className="px-5">THRESHOLD</th>

                      <th scope="col" className="px-5 text-center">TINDAKAN</th>

                    </tr>

                  </thead>

                  <tbody className="block space-y-2.5 lg:table-row-group lg:space-y-0 lg:divide-y lg:divide-slate-100 dark:lg:divide-slate-800/80">

                    {isLoadingSensors ? null : filteredSensors.length > 0 ? (

                      filteredSensors.map((item, idx) => {

                        const nameLower = (item.sensor_name || '').toLowerCase();

                        const isBoolean =

                          item.unit === 'Boolean' ||

                          item.unit === 'boolean' ||

                          nameLower.includes('asap') ||

                          nameLower.includes('pintu') ||

                          nameLower.includes('getaran') ||

                          nameLower.includes('bocor') ||

                          nameLower.includes('air') ||

                          nameLower.includes('gerak');



                        const isOffline = item.status === 'OFFLINE';
                        const isMaintenance = item.status === 'MAINTENANCE';
                        const showCondition = !isOffline && !isMaintenance;




                        let kondisiText = '-';

                        let kondisiSubLabel = '';

                        let subLabelColor = 'text-emerald-500';



                        if (showCondition) {

                          if (item.kondisi) {

                            kondisiText = item.kondisi;

                          } else if (isBoolean) {

                            const valNum = Number(item.current_value);

                            if (nameLower.includes('pintu')) {

                              kondisiText = valNum === 1 || item.current_value === 'Terbuka' ? 'Terbuka' : 'Tertutup';

                              kondisiSubLabel = kondisiText === 'Terbuka' ? 'Warning' : 'Normal';

                              subLabelColor = kondisiText === 'Terbuka' ? 'text-amber-500' : 'text-emerald-500';

                            } else {

                              const isDetected =

                                valNum === 1 ||

                                item.current_value === 'Terdeteksi' ||

                                item.status === 'CRITICAL' ||

                                item.status === 'EMERGENCY';

                              kondisiText = isDetected ? 'Terdeteksi' : 'Tidak Terdeteksi';



                              if (nameLower.includes('asap') || nameLower.includes('kebocoran')) {

                                kondisiSubLabel = isDetected ? 'Kritis' : 'Normal';

                                subLabelColor = isDetected ? 'text-rose-500' : 'text-emerald-500';

                              } else {

                                kondisiSubLabel = isDetected ? 'Kritis' : 'Normal';

                                subLabelColor = isDetected ? 'text-rose-500' : 'text-emerald-500';

                              }

                            }

                          } else if (item.current_value != null) {

                            kondisiText = `${item.current_value} ${item.unit || (nameLower.includes('suhu') ? '°C' : '%')}`;

                            if (nameLower.includes('suhu')) {

                              kondisiSubLabel = item.current_value >= 30 ? 'Kritis' : item.current_value >= 27 ? 'Peringatan' : 'Normal';

                              subLabelColor = kondisiSubLabel === 'Kritis' ? 'text-rose-500' : kondisiSubLabel === 'Peringatan' ? 'text-amber-500' : 'text-emerald-500';

                            } else if (nameLower.includes('kelembap') || nameLower.includes('kelembab')) {

                              kondisiSubLabel = item.current_value <= 29 || item.current_value >= 71 ? 'Kritis' : (item.current_value < 40 || item.current_value > 60) ? 'Peringatan' : 'Normal';

                              subLabelColor = kondisiSubLabel === 'Kritis' ? 'text-rose-500' : kondisiSubLabel === 'Peringatan' ? 'text-amber-500' : 'text-emerald-500';

                            }

                          }

                        }



                        // Utamakan label kondisi dari pemetaan respons jika tersedia.

                        if (item.kondisi_val && showCondition) kondisiText = item.kondisi_val;

                        if (item.kondisi_label && showCondition) {

                          kondisiSubLabel = item.kondisi_label;

                          subLabelColor =

                            kondisiSubLabel === 'Kritis'

                              ? 'text-rose-500'

                              : kondisiSubLabel === 'Peringatan' || kondisiSubLabel === 'Warning'

                              ? 'text-amber-500'

                              : kondisiSubLabel === 'Darurat'

                              ? 'text-slate-800 dark:text-slate-200 font-bold'

                              : 'text-emerald-500';

                        }



                        const isHighlighted = highlightedSensorCode === item.sensor_code;
                        const isCritical = showCondition &&
                          [item.status, kondisiSubLabel].some((status) => normalizeSeverity(status) === 'CRITICAL');

                        return (

                          <tr

                            id={`sensor-row-${item.sensor_code}`}

                            key={item.id || item.sensor_code}

                            data-critical={isCritical || undefined}
                            className={`group grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] grid-rows-[auto_1fr] gap-x-1.5 rounded-2xl border border-slate-200 p-2.5 transition-all max-lg:bg-white duration-300 min-[380px]:gap-x-2.5 min-[380px]:p-3 dark:border-slate-800 dark:max-lg:bg-slate-900 lg:table-row lg:rounded-none lg:border-0 lg:p-0 ${
                              isCritical
                                ? 'lg:bg-red-50 lg:hover:bg-red-100/70 lg:outline -outline-offset-1 outline-red-300 dark:lg:bg-red-950/30 dark:lg:hover:bg-red-950/50 dark:outline-red-800'
                                : isHighlighted
                                  ? 'bg-blue-50/80 dark:bg-blue-950/60'
                                  : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                            } ${isHighlighted ? 'ring-2 ring-blue-500' : ''}`}

                          >


                            <td className="hidden whitespace-nowrap px-5 py-4 text-center font-medium text-slate-400 lg:table-cell">

                              {idx + 1}

                            </td>




                            <td className="col-start-1 row-span-2 row-start-1 min-w-0 lg:px-5 lg:py-4 lg:whitespace-nowrap">
                              <div className="flex items-start gap-1.5 min-[380px]:gap-2.5 lg:items-center lg:gap-3 min-[380px]:max-lg:[&>div:first-child>div]:size-10">

                                <div className={isCritical ? '[&>div]:border [&>div]:border-red-300 [&>div]:bg-red-100/60 [&>div]:text-red-700 dark:[&>div]:border-red-800 dark:[&>div]:bg-red-900/35 dark:[&>div]:text-red-300' : ''}>
                                  {getSensorSvgIcon(item.sensor_name)}
                                </div>

                                <div className="min-w-0">
                                  <span className="block break-words text-xs font-bold leading-tight text-slate-900 dark:text-white lg:group-data-[critical=true]:text-red-700 dark:lg:group-data-[critical=true]:text-red-300 max-lg:text-ui-body">
                                    {item.sensor_name}
                                  </span>
                                  <div className="mt-0.5 break-words text-ui-meta leading-tight text-slate-500 dark:text-slate-400 lg:hidden">{item.sensor_code}</div>
                                  <div className="mt-1.5 flex flex-wrap gap-1 lg:hidden">
                                    <Badge status={isMaintenance ? 'MAINTENANCE' : isOffline ? 'OFFLINE' : 'NORMAL'} className="min-w-0 rounded-full px-1.5 py-0 text-ui-label">
                                      {isMaintenance ? 'Maintenance' : isOffline ? 'Offline' : 'Aktif'}
                                    </Badge>
                                    <Badge status={kondisiSubLabel || 'OFFLINE'} className="min-w-0 rounded-full px-1.5 py-0 text-ui-label">
                                      {kondisiSubLabel || '-'}
                                    </Badge>
                                  </div>
                                </div>

                              </div>

                            </td>




                            <td className="hidden whitespace-nowrap px-5 py-4 font-normal text-slate-500 dark:text-slate-400 lg:table-cell">

                              {item.sensor_code}

                            </td>




                            <td className="hidden whitespace-nowrap px-5 py-4 text-center lg:table-cell">

                              {isMaintenance ? (
                                <span className="inline-block rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-ui-body font-semibold text-violet-700 dark:text-violet-300">
                                  Maintenance
                                </span>
                              ) : !isOffline ? (

                                <span className="inline-block px-3 py-1 rounded-full text-ui-body font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/50">

                                  Online

                                </span>

                              ) : (

                                <span className="inline-block px-3 py-1 rounded-full text-ui-body font-semibold bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-400 border border-slate-200 dark:border-slate-700">

                                  Offline

                                </span>

                              )}

                            </td>




                            <td className="col-start-2 row-start-1 min-w-0 border-l border-slate-100 pl-2 dark:border-slate-800 lg:border-0 lg:px-5 lg:py-4 lg:text-center lg:whitespace-nowrap">
                              <div className="flex flex-col lg:items-center">

                                <span className="break-words text-xs font-bold leading-tight text-slate-900 dark:text-white lg:group-data-[critical=true]:text-red-700 dark:lg:group-data-[critical=true]:text-red-300 max-lg:text-ui-body">

                                  {kondisiText}

                                </span>

                                {kondisiSubLabel && (

                                  <span className={`mt-0.5 hidden text-ui-meta font-medium lg:inline ${subLabelColor}`}>

                                    {kondisiSubLabel}

                                  </span>

                                )}

                              </div>

                            </td>




                            <td className="col-start-2 row-start-2 min-w-0 border-l border-slate-100 pl-2 pt-1 dark:border-slate-800 lg:border-0 lg:px-5 lg:py-4 lg:whitespace-nowrap">
                              <div className="space-y-1 text-ui-label leading-tight lg:text-[11px]">

                                {item.threshold_info && item.threshold_info.length > 0 ? (

                                  item.threshold_info.map((t, tIdx) => (

                                    <div key={tIdx} className="flex items-start gap-1 break-words lg:items-center lg:gap-2 lg:whitespace-nowrap">

                                      <span

                                        className={`mt-0.5 size-1.5 shrink-0 rounded-full lg:mt-0 ${

                                          t.color === 'emerald'

                                            ? 'bg-emerald-500'

                                            : t.color === 'amber'

                                            ? 'bg-amber-400'

                                            : t.color === 'rose'

                                            ? 'bg-rose-500'

                                            : 'bg-slate-900 dark:bg-slate-300'

                                        }`}

                                      />

                                      <span className="text-slate-600 dark:text-slate-400 font-medium">

                                        {t.label}

                                      </span>

                                    </div>

                                  ))

                                ) : (

                                  <span className="text-slate-400 italic">Standar Sistem Aktif</span>

                                )}

                              </div>

                            </td>




                            <td className="col-start-3 row-span-2 row-start-1 self-center lg:px-5 lg:py-4 lg:text-center">
                              <div className="flex flex-col items-center justify-center gap-1.5 lg:flex-row lg:gap-2">


                                <button

                                  type="button"

                                  onClick={() => handleOpenDetail(item)}

                                  className="size-6 rounded-lg border border-blue-200 lg:size-7 dark:border-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 flex items-center justify-center transition-colors cursor-pointer"

                                  aria-label="Lihat Detail Sensor"
                                  title="Lihat Detail Sensor"

                                >

                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">

                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />

                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />

                                  </svg>

                                </button>



                                {canEditThreshold && item.is_editable !== false && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(item)}
                                    className="size-6 rounded-lg border border-blue-200 lg:size-7 dark:border-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 flex items-center justify-center transition-colors cursor-pointer"
                                    aria-label="Ubah Konfigurasi Sensor"
                                    title="Ubah Konfigurasi Sensor"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                  </button>
                                )}

                              </div>

                            </td>

                          </tr>

                        );

                      })

                    ) : (

                      <tr className="block lg:table-row">

                        <td colSpan="7" className="block px-5 py-8 text-center text-slate-500 lg:table-cell">

                          Tidak ada sensor yang cocok dengan pencarian Anda.

                        </td>

                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

            </div>




        {exportSensor !== null && (
          <SensorExportModal
            sensors={sensorsList}
            initialSensor={exportSensor}
            onClose={() => setExportSensor(null)}
          />
        )}




        {detailModalOpen && selectedSensor && (

          <SensorDetailModal

            key={selectedSensor.sensor_code || selectedSensor.id}

            isOpen={detailModalOpen}

            onClose={() => setDetailModalOpen(false)}

            sensor={selectedSensor}
            currentStatus={detailStatus}

            onOpenExport={canExport ? (sensor) => {
              setDetailModalOpen(false);
              setExportSensor(sensor.sensor_code);
            } : undefined}

          />

        )}




        {editModalOpen && selectedSensor && (

          <SensorEditModal

            key={selectedSensor.sensor_code}

            isOpen={editModalOpen}

            onClose={() => setEditModalOpen(false)}

            sensor={selectedSensor}

            onSave={handleSaveSensor}

            sensors={sensorsList}

            getSensorSvgIcon={getSensorSvgIcon}

          />

        )}

      </div>

    </>

  );

};



export default SensorsPage;

