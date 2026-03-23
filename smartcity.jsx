import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  MapPin, 
  Thermometer, 
  Droplets, 
  AlertTriangle, 
  Search, 
  Filter, 
  RefreshCw,
  ArrowUpDown,
  List
} from 'lucide-react';

// --- India-Specific Mock Data Configuration ---
const LOCATIONS = [
  'Connaught Place, Delhi', 
  'Hitech City, Hyderabad', 
  'Bandra Kurla Complex, Mumbai', 
  'Whitefield, Bengaluru', 
  'T. Nagar, Chennai',
  'Salt Lake Sector V, Kolkata',
  'Cyber Hub, Gurugram',
  'Viman Nagar, Pune'
];

const generateSensorData = (count = 20) => {
  return Array.from({ length: count }, (_, i) => {
    // Temperature range adjusted for Indian climate (20°C to 48°C)
    const temp = Math.floor(Math.random() * (48 - 20) + 20);
    const humidity = Math.floor(Math.random() * (95 - 15) + 15);
    
    // Status logic: Heatwave conditions (Temp > 42) or extreme dry heat (Humidity < 20)
    const isAbnormal = temp > 42 || humidity < 20;
    
    return {
      _id: `IN-IOT-${1000 + i}`,
      sensorId: `S-ID-${i + 101}`,
      location: LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)],
      temperature: temp,
      humidity: humidity,
      status: isAbnormal ? 'Critical' : 'Normal',
      lastUpdated: new Date().toISOString()
    };
  });
};

const App = () => {
  const [sensors, setSensors] = useState([]);
  const [searchLocation, setSearchLocation] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortOrder, setSortOrder] = useState('desc'); 
  const [limit, setLimit] = useState(15);
  const [isLive, setIsLive] = useState(true);

  // Initialize data
  useEffect(() => {
    setSensors(generateSensorData(50));
  }, []);

  // Simulate real-time updates (IoT Stream)
  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      setSensors(prev => prev.map(s => {
        if (Math.random() > 0.7) {
          const newTemp = Math.max(20, Math.min(48, s.temperature + (Math.random() > 0.5 ? 1 : -1)));
          const newHum = Math.max(15, Math.min(95, s.humidity + (Math.random() > 0.5 ? 2 : -2)));
          return {
            ...s,
            temperature: newTemp,
            humidity: newHum,
            status: (newTemp > 42 || newHum < 20) ? 'Critical' : 'Normal',
            lastUpdated: new Date().toISOString()
          };
        }
        return s;
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, [isLive]);

  // --- MongoDB-Style Logic ---
  const filteredSensors = useMemo(() => {
    let result = [...sensors];

    if (searchLocation) {
      result = result.filter(s => s.location.toLowerCase().includes(searchLocation.toLowerCase()));
    }

    if (filterStatus !== 'All') {
      result = result.filter(s => s.status === filterStatus);
    }

    result.sort((a, b) => {
      return sortOrder === 'desc' 
        ? b.temperature - a.temperature 
        : a.temperature - b.temperature;
    });

    return result.slice(0, limit);
  }, [sensors, searchLocation, filterStatus, sortOrder, limit]);

  const stats = {
    total: sensors.length,
    critical: sensors.filter(s => s.status === 'Critical').length,
    avgTemp: (sensors.reduce((acc, curr) => acc + curr.temperature, 0) / sensors.length).toFixed(1)
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header - Switched to Deep Blue / Indigo */}
      <header className="bg-slate-900 text-white p-6 shadow-lg border-b-4 border-blue-500 relative overflow-hidden">
        {/* Decorative Grid Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600/20 p-2 rounded-lg border border-blue-500/30">
              <Activity className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Smart City India Control</h1>
              <p className="text-blue-200/70 text-sm">Centralized IoT Monitoring System</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-blue-950 px-4 py-2 rounded-full border border-blue-800">
              <span className={`w-3 h-3 rounded-full ${isLive ? 'bg-blue-400 animate-pulse' : 'bg-slate-600'}`}></span>
              <span className="text-xs font-bold tracking-widest text-blue-200">{isLive ? 'LIVE TELEMETRY' : 'FEED PAUSED'}</span>
            </div>
            <button 
              onClick={() => setIsLive(!isLive)}
              className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-lg transition-all shadow-lg active:scale-95"
            >
              <RefreshCw className={`w-5 h-5 ${isLive ? 'animate-spin-slow' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 text-sm font-medium">Pan-India Sensors</p>
                <h3 className="text-3xl font-bold text-slate-800">{stats.total}</h3>
              </div>
              <MapPin className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 text-sm font-medium">Avg. Network Temp</p>
                <h3 className="text-3xl font-bold text-slate-800">{stats.avgTemp}°C</h3>
              </div>
              <Thermometer className="w-8 h-8 text-orange-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-red-100 ring-1 ring-red-50">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-red-500 text-sm font-medium">Heatwave Alerts</p>
                <h3 className="text-3xl font-bold text-red-600">{stats.critical}</h3>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Dashboard Controls */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[250px] relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Filter by city (e.g. Delhi, Mumbai)..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <select 
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none cursor-pointer"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">All Readings</option>
              <option value="Normal">Normal Range</option>
              <option value="Critical">Abnormal Range</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-slate-500" />
            <select 
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none cursor-pointer"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="desc">Highest Temp First</option>
              <option value="asc">Lowest Temp First</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <List className="w-4 h-4 text-slate-500" />
            <select 
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none cursor-pointer"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            >
              <option value={5}>Show 5</option>
              <option value={15}>Show 15</option>
              <option value={30}>Show 30</option>
            </select>
          </div>
        </div>

        {/* Real-time Data Table */}
        <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Sensor ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Indian Region</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Temp (°C)</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Humidity (%)</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Health Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Last Sync</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSensors.length > 0 ? filteredSensors.map((sensor) => (
                  <tr key={sensor._id} className={`transition-colors ${sensor.status === 'Critical' ? 'bg-red-50/40' : 'hover:bg-blue-50/30'}`}>
                    <td className="px-6 py-4 font-mono text-sm font-bold text-blue-700">{sensor.sensorId}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-medium text-slate-700">{sensor.location}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className={`inline-flex items-center gap-1 font-bold ${sensor.temperature > 42 ? 'text-red-600' : 'text-slate-700'}`}>
                        {sensor.temperature}°C
                        {sensor.temperature > 42 && <AlertTriangle className="w-4 h-4" />}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1 text-sm text-slate-600">
                        <Droplets className="w-3 h-3 text-blue-400" />
                        {sensor.humidity}%
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        sensor.status === 'Critical' 
                          ? 'bg-red-600 text-white shadow-sm' 
                          : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {sensor.status === 'Critical' ? 'CRITICAL ALERT' : 'OPTIMAL'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 font-mono">
                      {new Date(sensor.lastUpdated).toLocaleTimeString('en-IN')}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Search className="w-10 h-10 text-slate-200" />
                        <p className="text-slate-500 italic">No telemetry data matching these filters.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="bg-slate-50 p-4 border-t border-slate-200 text-[10px] font-bold text-slate-400 flex justify-between uppercase tracking-tighter">
            <span>Live Result Stream: {filteredSensors.length} / {sensors.length} nodes</span>
            <span>Schema: SMARTCITY_IND_V3.1_AZURE_BLUE</span>
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 4s linear infinite;
        }
      `}} />
    </div>
  );
};

export default App;