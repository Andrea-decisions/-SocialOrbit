import React, { useState, useMemo } from 'react';
import { Person, WeeklyData, Frequency } from './types';
import { getAllWeeks, isVisitInWeek, calculatePersonFrequency, formatDate, isVisitInDayOfPattern } from './utils/dateUtils';
import TimelineChart from './components/TimelineChart';
import ProfileModal from './components/ProfileModal';
import { SAMPLE_PEOPLE } from './testData';
import { 
  Users, 
  MapPin, 
  Calendar as CalendarIcon, 
  ChevronRight,
  UserPlus,
  Settings,
  Heart,
  Info
} from 'lucide-react';

const App: React.FC = () => {
  const [people, setPeople] = useState<Person[]>(SAMPLE_PEOPLE);
  const [selectedWeek, setSelectedWeek] = useState<WeeklyData | null>(null);
  const [viewMode, setViewMode] = useState<'pattern' | 'annual'>('pattern');
  const [showFriendsOnly, setShowFriendsOnly] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);

  // Strictly filtered friends for directory listing and feed details
  const friendsOnly = useMemo(() => people.filter(p => p.isFriend), [people]);

  // Weekly data for the Annual view (Focusing on 2026)
  // Aggregates everyone for density but identifies friends for highlighting
  const weeklyData = useMemo(() => {
    const weeks = getAllWeeks();
    return weeks.map(w => {
      const weekVisitors: WeeklyData['visitors'] = [];
      people.forEach(person => {
        const freq = calculatePersonFrequency(person.visits);
        person.visits.forEach(visit => {
          if (isVisitInWeek(visit, w.number, 2026)) {
            weekVisitors.push({
              personId: person.id,
              nickname: person.nickname,
              isFriend: person.isFriend,
              frequency: freq,
              visit
            });
          }
        });
      });

      const getCount = (f: Frequency, friendOnly: boolean | null = null) => {
        return weekVisitors.filter(v => {
          const matchFreq = v.frequency === f;
          if (friendOnly === null) return matchFreq;
          return matchFreq && v.isFriend === friendOnly;
        }).length;
      };

      return {
        weekNumber: w.number,
        weekLabel: w.label,
        always: getCount(Frequency.ALWAYS),
        often: getCount(Frequency.OFTEN),
        sometimes: getCount(Frequency.SOMETIMES),
        occasionally: getCount(Frequency.OCCASIONALLY),
        rarely: getCount(Frequency.RARELY),
        alwaysFriends: getCount(Frequency.ALWAYS, true),
        oftenFriends: getCount(Frequency.OFTEN, true),
        sometimesFriends: getCount(Frequency.SOMETIMES, true),
        occasionallyFriends: getCount(Frequency.OCCASIONALLY, true),
        rarelyFriends: getCount(Frequency.RARELY, true),
        alwaysOthers: getCount(Frequency.ALWAYS, false),
        oftenOthers: getCount(Frequency.OFTEN, false),
        sometimesOthers: getCount(Frequency.SOMETIMES, false),
        occasionallyOthers: getCount(Frequency.OCCASIONALLY, false),
        rarelyOthers: getCount(Frequency.RARELY, false),
        total: weekVisitors.length,
        visitors: weekVisitors
      } as WeeklyData;
    });
  }, [people]);

  // Daily data for the smooth Pattern view (Aggregate across all years)
  const patternData = useMemo(() => {
    const days = Array.from({ length: 365 }, (_, i) => i + 1);
    return days.map(d => {
      let counts = { always: 0, often: 0, sometimes: 0, occasionally: 0, rarely: 0, total: 0 };
      people.forEach(person => {
        const freq = calculatePersonFrequency(person.visits);
        if (person.visits.some(v => isVisitInDayOfPattern(v, d))) {
          const key = freq.toLowerCase() as keyof typeof counts;
          counts[key]++;
          counts.total++;
        }
      });
      return { dayOfYear: d, ...counts };
    });
  }, [people]);

  const activeChartData = viewMode === 'pattern' ? patternData : weeklyData;

  const feedVisitors = useMemo(() => {
    let list = [];
    if (selectedWeek && viewMode === 'annual') {
      list = selectedWeek.visitors;
    } else {
      list = people.flatMap(p => 
        p.visits.map(v => ({
          personId: p.id,
          nickname: p.nickname,
          isFriend: p.isFriend,
          frequency: calculatePersonFrequency(p.visits),
          visit: v
        }))
      );
    }

    // MANDATORY PRIVACY: The feed only ever shows detailed visit dates for friends.
    // Strangers contribute to chart counts but their individual dates are hidden.
    return list.filter(v => v.isFriend)
               .sort((a, b) => new Date(a.visit.startDate).getTime() - new Date(b.visit.startDate).getTime());
  }, [selectedWeek, people, viewMode]);

  const globalMaxY = useMemo(() => {
    let max = 5;
    const dataset = viewMode === 'pattern' ? patternData : weeklyData;
    dataset.forEach((d: any) => {
      if (d.total > max) max = d.total;
    });
    return max + 2; 
  }, [patternData, weeklyData, viewMode]);

  const handleSavePerson = (person: Person) => {
    if (people.find(p => p.id === person.id)) {
      setPeople(people.map(p => p.id === person.id ? person : p));
    } else {
      setPeople([...people, person]);
    }
    setEditingPerson(null);
  };

  const handleDeletePerson = (id: string) => {
    setPeople(people.filter(p => p.id !== id));
    setEditingPerson(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <Users className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight text-slate-800 uppercase">Social<span className="text-indigo-600">Orbit</span></span>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden sm:flex items-center gap-1 text-sm font-medium text-slate-400">
                <MapPin className="w-4 h-4" />
                <span>Global Community Hub</span>
              </div>
              <button 
                onClick={() => { setEditingPerson(null); setIsModalOpen(true); }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-100 flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Add Profile
              </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col max-h-[700px]">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div>
                  <h2 className="font-bold text-slate-800">Friend Directory</h2>
                  <p className="text-xs text-slate-400">Showing {friendsOnly.length} recorded friends</p>
                </div>
                <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-lg">Private</span>
              </div>
              <div className="divide-y divide-slate-50 overflow-y-auto custom-scrollbar">
                {friendsOnly.sort((a,b) => a.nickname.localeCompare(b.nickname)).map(p => {
                  const freq = calculatePersonFrequency(p.visits);
                  return (
                    <button 
                      key={p.id}
                      onClick={() => { setEditingPerson(p); setIsModalOpen(true); }}
                      className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm bg-rose-100 text-rose-600">
                          {p.nickname.charAt(0)}
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                            {p.nickname}
                            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                          </p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{freq} Visitor</p>
                        </div>
                      </div>
                      <Settings className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors" />
                    </button>
                  );
                })}
                {friendsOnly.length === 0 && (
                  <div className="p-12 text-center text-slate-400 text-sm">
                    No friends in your circle yet. Add some to track their visits!
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 bg-slate-100/50 rounded-3xl border border-slate-200/50">
              <div className="flex items-center gap-2 mb-2 text-slate-600">
                <Info className="w-4 h-4" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Privacy Notice</h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Specific visit timings are only visible for people marked as <span className="font-bold text-rose-500">Close Friends</span>. 
                Others contribute to community density counts in the charts but their individual profiles and stay dates are hidden.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <TimelineChart 
              data={activeChartData} 
              selectedWeek={selectedWeek}
              maxScale={globalMaxY} 
              viewMode={viewMode} 
              setViewMode={(m) => { setViewMode(m); setSelectedWeek(null); }} 
              onWeekClick={setSelectedWeek}
              showFriendsOnly={showFriendsOnly}
              setShowFriendsOnly={setShowFriendsOnly}
            />

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    {selectedWeek && viewMode === 'annual' ? `Friends in Week ${selectedWeek.weekNumber}` : 'Friends Activity Feed'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selectedWeek && viewMode === 'annual' 
                      ? `${selectedWeek.visitors.filter(v => v.isFriend).length} friends present (out of ${selectedWeek.total} total visitors)` 
                      : `Detailed schedule for your inner circle only`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                   {selectedWeek && viewMode === 'annual' && (
                    <button onClick={() => setSelectedWeek(null)} className="text-xs font-bold text-indigo-600 px-3 py-1.5 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
                      Clear Filter
                    </button>
                  )}
                </div>
              </div>

              <div className="divide-y divide-slate-100 min-h-[300px] max-h-[600px] overflow-y-auto custom-scrollbar">
                {feedVisitors.length > 0 ? (
                  feedVisitors.map((v, idx) => (
                    <div key={`${v.personId}-${idx}`} className="p-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black shadow-sm border transition-all bg-rose-50 text-rose-500 border-rose-100">
                          {v.nickname.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 flex items-center gap-2">
                            {v.nickname}
                            <span className={`text-[10px] px-2 py-0.5 rounded uppercase tracking-tighter font-bold ${
                              v.frequency === Frequency.ALWAYS ? 'bg-blue-100 text-blue-700' :
                              v.frequency === Frequency.OFTEN ? 'bg-cyan-100 text-cyan-700' :
                              v.frequency === Frequency.SOMETIMES ? 'bg-amber-100 text-amber-700' :
                              'bg-indigo-50 text-indigo-600'
                            }`}>
                              {v.frequency}
                            </span>
                            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                          </p>
                          <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5 font-medium">
                            <CalendarIcon className="w-3 h-3" />
                            {formatDate(v.visit.startDate)} — {formatDate(v.visit.endDate)}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          const person = people.find(p => p.id === v.personId);
                          if (person) { setEditingPerson(person); setIsModalOpen(true); }
                        }}
                        className="p-2 hover:bg-indigo-50 rounded-xl transition-all"
                      >
                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="p-20 text-center">
                    <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Heart className="w-8 h-8 text-rose-200" />
                    </div>
                    <p className="text-slate-400 text-sm font-medium">No friend activity for this selection.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <ProfileModal 
        key={editingPerson?.id || 'new-profile'}
        isOpen={isModalOpen}
        person={editingPerson}
        onClose={() => { setIsModalOpen(false); setEditingPerson(null); }}
        onSave={handleSavePerson}
        onDelete={handleDeletePerson}
      />
    </div>
  );
};

export default App;