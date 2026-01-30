
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceArea,
  AreaChart,
  Area
} from 'recharts';
import { WeeklyData } from '../types';
import { Layers, CalendarDays, Heart } from 'lucide-react';
import { getMonthNameFromDay } from '../utils/dateUtils';

interface TimelineChartProps {
  data: any[]; 
  selectedWeek: WeeklyData | null;
  onWeekClick: (week: WeeklyData) => void;
  viewMode: 'pattern' | 'annual';
  setViewMode: (mode: 'pattern' | 'annual') => void;
  maxScale: number;
  showFriendsOnly: boolean;
  setShowFriendsOnly: (val: boolean) => void;
}

const FREQUENCY_COLORS = {
  always: '#1e40af',       
  often: '#0891b2',        
  sometimes: '#f59e0b',    
  occasionally: '#f97316', 
  rarely: '#e11d48',
  ghost: '#e2e8f0'         // Muted gray for non-friends
};

const CustomTooltip = ({ active, payload, label, viewMode, showFriendsOnly }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isPattern = viewMode === 'pattern';
    
    // Filter out internal friend/other keys from tooltip to keep it clean
    const visibleEntries = payload.filter((e: any) => 
      !showFriendsOnly || (!e.dataKey.includes('Others') && !e.dataKey.includes('Friends')) || e.dataKey.includes('Friends')
    );

    return (
      <div className="bg-white p-4 shadow-xl border border-slate-100 rounded-xl pointer-events-none">
        <div className="flex items-center justify-between gap-4 mb-2">
          <p className="text-sm font-bold text-slate-800">
            {isPattern ? `${getMonthNameFromDay(label)} (Day ${label})` : `Week ${label}`}
          </p>
          {showFriendsOnly && !isPattern && <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />}
        </div>
        <div className="space-y-1.5">
          {visibleEntries.slice().reverse().map((entry: any) => {
            const isFriendPart = entry.dataKey.includes('Friends');
            const isOtherPart = entry.dataKey.includes('Others');
            
            // If showing friends highlight, only show friends in tooltip or aggregate them
            if (showFriendsOnly && isOtherPart) return null;

            const label = entry.name.replace('Friends', '').trim();

            return (
              <div key={entry.dataKey} className="flex items-center justify-between gap-6 text-xs font-semibold">
                <span className="flex items-center gap-2" style={{ color: entry.color }}>
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></div>
                  {label}
                </span>
                <span className="text-slate-900">{entry.value}</span>
              </div>
            );
          })}
          <div className="text-[10px] text-slate-400 mt-2 pt-2 border-t flex justify-between uppercase tracking-wider">
            <span>{showFriendsOnly ? 'Friends Present' : 'Total Presence'}</span>
            <span>{showFriendsOnly && !isPattern ? data.visitors.filter((v:any) => v.isFriend).length : data.total}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const TimelineChart: React.FC<TimelineChartProps> = ({ 
  data, 
  selectedWeek, 
  onWeekClick, 
  viewMode, 
  setViewMode, 
  maxScale,
  showFriendsOnly,
  setShowFriendsOnly
}) => {
  const isPattern = viewMode === 'pattern';

  return (
    <div className="w-full h-[450px] bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Community Orbit</h2>
          <p className="text-xs text-slate-400 mt-1">
            {isPattern ? 'Aggregate community density across a typical year' : 'Scheduled commitments for the year 2026'}
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {!isPattern && (
            <button
              onClick={() => setShowFriendsOnly(!showFriendsOnly)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                showFriendsOnly 
                  ? 'bg-rose-50 border-rose-100 text-rose-600 shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${showFriendsOnly ? 'fill-rose-500' : ''}`} />
              Inner Circle
            </button>
          )}

          <div className="bg-slate-100 p-1 rounded-xl flex items-center">
            <button
              onClick={(e) => { e.stopPropagation(); setViewMode('pattern'); }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                isPattern ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Layers className="w-3 h-3" />
              Patterns
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setViewMode('annual'); }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                !isPattern ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <CalendarDays className="w-3 h-3" />
              2026 View
            </button>
          </div>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height="75%">
        {isPattern ? (
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            style={{ outline: 'none' }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="dayOfYear" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#94a3b8' }}
              interval={30}
              tickFormatter={(val) => getMonthNameFromDay(val)}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#94a3b8' }}
              domain={[0, maxScale]}
            />
            <Tooltip 
              content={<CustomTooltip viewMode={viewMode} showFriendsOnly={false} />} 
              cursor={{ stroke: '#6366f1', strokeWidth: 1, strokeDasharray: '5 5' }}
              wrapperStyle={{ outline: 'none' }}
            />
            <Legend 
              verticalAlign="top" 
              align="right" 
              iconType="circle"
              wrapperStyle={{ paddingBottom: '20px', fontSize: '11px', fontWeight: 600, textTransform: 'capitalize' }}
            />
            <Area type="monotone" name="Always" dataKey="always" stackId="1" stroke={FREQUENCY_COLORS.always} fill={FREQUENCY_COLORS.always} fillOpacity={0.8} isAnimationActive={false} />
            <Area type="monotone" name="Often" dataKey="often" stackId="1" stroke={FREQUENCY_COLORS.often} fill={FREQUENCY_COLORS.often} fillOpacity={0.8} isAnimationActive={false} />
            <Area type="monotone" name="Sometimes" dataKey="sometimes" stackId="1" stroke={FREQUENCY_COLORS.sometimes} fill={FREQUENCY_COLORS.sometimes} fillOpacity={0.8} isAnimationActive={false} />
            <Area type="monotone" name="Occasionally" dataKey="occasionally" stackId="1" stroke={FREQUENCY_COLORS.occasionally} fill={FREQUENCY_COLORS.occasionally} fillOpacity={0.8} isAnimationActive={false} />
            <Area type="monotone" name="Rarely" dataKey="rarely" stackId="1" stroke={FREQUENCY_COLORS.rarely} fill={FREQUENCY_COLORS.rarely} fillOpacity={0.8} isAnimationActive={false} />
          </AreaChart>
        ) : (
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            style={{ outline: 'none' }}
            className="cursor-pointer"
            onClick={(state) => {
              if (state && state.activeLabel) {
                const weekNum = Number(state.activeLabel);
                const weekData = data.find((d: any) => d.weekNumber === weekNum);
                if (weekData) onWeekClick(weekData);
              }
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="weekNumber" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#94a3b8' }}
              interval={3}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#94a3b8' }}
              domain={[0, maxScale]}
            />
            <Tooltip 
              content={<CustomTooltip viewMode={viewMode} showFriendsOnly={showFriendsOnly} />} 
              cursor={{ fill: '#f8fafc' }}
              wrapperStyle={{ outline: 'none' }}
            />
            <Legend 
              verticalAlign="top" 
              align="right" 
              iconType="circle"
              wrapperStyle={{ paddingBottom: '20px', fontSize: '11px', fontWeight: 600, textTransform: 'capitalize' }}
            />

            {selectedWeek && !isPattern && (
              <ReferenceArea 
                x1={selectedWeek.weekNumber - 0.45} 
                x2={selectedWeek.weekNumber + 0.45} 
                fill="#6366f1" 
                fillOpacity={0.12} 
                stroke="#6366f1"
                strokeOpacity={0.3}
                strokeDasharray="4 2"
                isFront={false}
              />
            )}
            
            {showFriendsOnly ? (
              // Highlighted Mode: Stack Friends vs Others for each frequency
              <>
                <Bar dataKey="alwaysFriends" name="Always" stackId="a" fill={FREQUENCY_COLORS.always} isAnimationActive={false} />
                <Bar dataKey="alwaysOthers" name="Others (Always)" stackId="a" fill={FREQUENCY_COLORS.ghost} fillOpacity={0.4} isAnimationActive={false} />
                <Bar dataKey="oftenFriends" name="Often" stackId="a" fill={FREQUENCY_COLORS.often} isAnimationActive={false} />
                <Bar dataKey="oftenOthers" name="Others (Often)" stackId="a" fill={FREQUENCY_COLORS.ghost} fillOpacity={0.4} isAnimationActive={false} />
                <Bar dataKey="sometimesFriends" name="Sometimes" stackId="a" fill={FREQUENCY_COLORS.sometimes} isAnimationActive={false} />
                <Bar dataKey="sometimesOthers" name="Others (Sometimes)" stackId="a" fill={FREQUENCY_COLORS.ghost} fillOpacity={0.4} isAnimationActive={false} />
                <Bar dataKey="occasionallyFriends" name="Occasionally" stackId="a" fill={FREQUENCY_COLORS.occasionally} isAnimationActive={false} />
                <Bar dataKey="occasionallyOthers" name="Others (Occasionally)" stackId="a" fill={FREQUENCY_COLORS.ghost} fillOpacity={0.4} isAnimationActive={false} />
                <Bar dataKey="rarelyFriends" name="Rarely" stackId="a" fill={FREQUENCY_COLORS.rarely} isAnimationActive={false} />
                <Bar dataKey="rarelyOthers" name="Others (Rarely)" stackId="a" fill={FREQUENCY_COLORS.ghost} fillOpacity={0.4} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </>
            ) : (
              // Standard View
              <>
                <Bar dataKey="always" name="Always" stackId="a" fill={FREQUENCY_COLORS.always} isAnimationActive={false} />
                <Bar dataKey="often" name="Often" stackId="a" fill={FREQUENCY_COLORS.often} isAnimationActive={false} />
                <Bar dataKey="sometimes" name="Sometimes" stackId="a" fill={FREQUENCY_COLORS.sometimes} isAnimationActive={false} />
                <Bar dataKey="occasionally" name="Occasionally" stackId="a" fill={FREQUENCY_COLORS.occasionally} isAnimationActive={false} />
                <Bar dataKey="rarely" name="Rarely" stackId="a" fill={FREQUENCY_COLORS.rarely} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </>
            )}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

export default TimelineChart;
