import { useState, useEffect, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell, Legend, AreaChart, Area
} from "recharts";

/* ═══════════════════════════════════════════
   SEED DATA
═══════════════════════════════════════════ */
const SUBJECTS = ["Mathematics", "Science", "English", "History", "Computer"];
const CLASSES  = ["Grade 9A", "Grade 9B", "Grade 10A", "Grade 10B"];
const UNITS = {
  Mathematics: ["Number Systems", "Algebra", "Geometry", "Trigonometry", "Statistics"],
  Science:     ["Cell Biology", "Chemistry Basics", "Physics Motion", "Ecosystems", "Genetics"],
  English:     ["Grammar", "Reading Comprehension", "Essay Writing", "Poetry", "Literature"],
  History:     ["Ancient Civilizations", "Medieval Period", "Industrial Revolution", "World Wars", "Modern History"],
  Computer:    ["Programming Basics", "Data Structures", "Web Dev", "Databases", "AI & ML"],
};
const INSTRUCTION_METHODS = ["Lecture", "Group Work", "Lab/Practical", "Flipped Classroom", "Project-Based", "Discussion", "Online Module"];
const ASSESSMENT_TYPES    = ["Quiz", "Assignment", "Midterm Exam", "Final Exam", "Project", "Practical"];

const STUDENTS = [
  { id:"S001", name:"Aria Chen",      class:"Grade 10A" },
  { id:"S002", name:"Marcus Reid",    class:"Grade 10A" },
  { id:"S003", name:"Zoe Patel",      class:"Grade 10A" },
  { id:"S004", name:"Liam Torres",    class:"Grade 10B" },
  { id:"S005", name:"Nadia Osei",     class:"Grade 10B" },
  { id:"S006", name:"Ethan Bloom",    class:"Grade 10B" },
  { id:"S007", name:"Priya Sharma",   class:"Grade 9A"  },
  { id:"S008", name:"Kofi Asante",    class:"Grade 9A"  },
  { id:"S009", name:"Yuki Tanaka",    class:"Grade 9A"  },
  { id:"S010", name:"Beatriz Costa",  class:"Grade 9B"  },
];

const mkCurriculum = () => {
  const data = {};
  SUBJECTS.forEach(sub => {
    data[sub] = {};
    CLASSES.forEach(cls => {
      data[sub][cls] = Object.fromEntries(
        UNITS[sub].map(u => [u, { taught: false, date: "", notes: "" }])
      );
    });
  });
  return data;
};

const mkAssessments = () => [
  { id:"A1", student:"S001", subject:"Mathematics", type:"Quiz",       score:88, maxScore:100, date:"2024-03-01", notes:"Good work" },
  { id:"A2", student:"S003", subject:"Science",     type:"Assignment", score:95, maxScore:100, date:"2024-03-02", notes:"Excellent" },
  { id:"A3", student:"S002", subject:"English",     type:"Quiz",       score:72, maxScore:100, date:"2024-03-03", notes:"Needs review" },
  { id:"A4", student:"S005", subject:"Mathematics", type:"Midterm Exam",score:81,maxScore:100, date:"2024-03-05", notes:"Solid" },
  { id:"A5", student:"S004", subject:"Computer",    type:"Project",    score:60, maxScore:100, date:"2024-03-06", notes:"Incomplete" },
  { id:"A6", student:"S007", subject:"History",     type:"Assignment", score:92, maxScore:100, date:"2024-03-07", notes:"" },
  { id:"A7", student:"S008", subject:"Science",     type:"Quiz",       score:55, maxScore:100, date:"2024-03-08", notes:"Struggling" },
  { id:"A8", student:"S009", subject:"English",     type:"Final Exam", score:78, maxScore:100, date:"2024-03-09", notes:"" },
];

const mkLessons = () => [
  { id:"L1", date:"2024-03-01", subject:"Mathematics", class:"Grade 10A", unit:"Algebra",         method:"Lecture",          duration:45, objectives:"Solve linear equations", outcome:"Good",    notes:"" },
  { id:"L2", date:"2024-03-02", subject:"Science",     class:"Grade 9A",  unit:"Cell Biology",    method:"Lab/Practical",    duration:60, objectives:"Observe cell division",   outcome:"Excellent",notes:"" },
  { id:"L3", date:"2024-03-03", subject:"English",     class:"Grade 10B", unit:"Essay Writing",   method:"Group Work",       duration:45, objectives:"Draft introductions",     outcome:"Fair",    notes:"" },
  { id:"L4", date:"2024-03-04", subject:"History",     class:"Grade 9B",  unit:"World Wars",      method:"Discussion",       duration:50, objectives:"Analyse causes of WW1",   outcome:"Good",    notes:"" },
  { id:"L5", date:"2024-03-05", subject:"Computer",    class:"Grade 10A", unit:"Web Dev",         method:"Project-Based",    duration:60, objectives:"Build a basic webpage",   outcome:"Excellent",notes:"" },
];

/* ═══════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════ */
const uid = () => Math.random().toString(36).slice(2,8).toUpperCase();
const gradeColor = (pct) =>
  pct >= 90 ? "#10b981" : pct >= 75 ? "#3b82f6" : pct >= 60 ? "#f59e0b" : "#ef4444";
const gradeLetter = (pct) =>
  pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : "D";
const outcomeColor = { Excellent:"#10b981", Good:"#3b82f6", Fair:"#f59e0b", Poor:"#ef4444" };

/* ═══════════════════════════════════════════
   MINI COMPONENTS
═══════════════════════════════════════════ */
const Tag = ({ label, color="#6366f1" }) => (
  <span style={{ background:color+"18", color, border:`1px solid ${color}33`, borderRadius:6, padding:"2px 9px", fontSize:11, fontWeight:700, whiteSpace:"nowrap" }}>{label}</span>
);

const Card = ({ children, style={} }) => (
  <div style={{ background:"#fff", borderRadius:16, border:"1px solid #e8edf8", boxShadow:"0 2px 12px rgba(0,0,0,.05)", padding:24, ...style }}>
    {children}
  </div>
);

const Stat = ({ icon, label, value, color="#6366f1", sub }) => (
  <div style={{ background:"#fff", borderRadius:14, border:`1.5px solid ${color}22`, padding:"18px 22px", position:"relative", overflow:"hidden" }}>
    <div style={{ position:"absolute", top:-16, right:-16, width:64, height:64, borderRadius:"50%", background:color+"12" }} />
    <div style={{ fontSize:22, marginBottom:8 }}>{icon}</div>
    <div style={{ fontSize:26, fontWeight:800, color, fontFamily:"'Syne',sans-serif" }}>{value}</div>
    <div style={{ fontSize:12, fontWeight:600, color:"#6b7280", marginTop:3 }}>{label}</div>
    {sub && <div style={{ fontSize:11, color:"#9ca3af", marginTop:2 }}>{sub}</div>}
  </div>
);

const SectionTitle = ({ children, accent="#6366f1" }) => (
  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:20 }}>
    <div style={{ width:4, height:22, borderRadius:4, background:accent }} />
    <h2 style={{ margin:0, fontSize:16, fontWeight:800, color:"#1e2440", fontFamily:"'Syne',sans-serif" }}>{children}</h2>
  </div>
);

const Input = ({ label, ...props }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
    {label && <label style={{ fontSize:11, fontWeight:700, color:"#6b7280", letterSpacing:.5 }}>{label}</label>}
    <input {...props} style={{ background:"#f8faff", border:"1.5px solid #e2e8f0", borderRadius:9, padding:"9px 13px", fontSize:13, color:"#1e2440", fontFamily:"'DM Sans',sans-serif", outline:"none", transition:"border .15s", ...props.style }}
      onFocus={e=>e.target.style.borderColor="#6366f1"}
      onBlur={e=>e.target.style.borderColor="#e2e8f0"} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
    {label && <label style={{ fontSize:11, fontWeight:700, color:"#6b7280", letterSpacing:.5 }}>{label}</label>}
    <select {...props} style={{ background:"#f8faff", border:"1.5px solid #e2e8f0", borderRadius:9, padding:"9px 13px", fontSize:13, color:"#1e2440", fontFamily:"'DM Sans',sans-serif", outline:"none", cursor:"pointer", ...props.style }}>
      {options.map(o => typeof o === "string"
        ? <option key={o} value={o}>{o}</option>
        : <option key={o.v} value={o.v}>{o.l}</option>
      )}
    </select>
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
    {label && <label style={{ fontSize:11, fontWeight:700, color:"#6b7280", letterSpacing:.5 }}>{label}</label>}
    <textarea {...props} style={{ background:"#f8faff", border:"1.5px solid #e2e8f0", borderRadius:9, padding:"9px 13px", fontSize:13, color:"#1e2440", fontFamily:"'DM Sans',sans-serif", outline:"none", resize:"vertical", minHeight:70, ...props.style }}
      onFocus={e=>e.target.style.borderColor="#6366f1"}
      onBlur={e=>e.target.style.borderColor="#e2e8f0"} />
  </div>
);

const Btn = ({ children, variant="primary", ...props }) => {
  const v = {
    primary: { background:"linear-gradient(135deg,#6366f1,#4f46e5)", color:"#fff", border:"none" },
    success: { background:"#10b98122", color:"#059669", border:"1.5px solid #10b98144" },
    danger:  { background:"#ef444422", color:"#dc2626", border:"1.5px solid #ef444444" },
    ghost:   { background:"#f8faff",   color:"#4b5680", border:"1.5px solid #e2e8f0" },
  }[variant];
  return (
    <button {...props} style={{ ...v, borderRadius:10, padding:"9px 18px", fontSize:13, fontWeight:700, fontFamily:"'DM Sans',sans-serif", cursor:"pointer", display:"inline-flex", alignItems:"center", gap:6, transition:"opacity .15s, transform .1s", ...props.style }}
      onMouseEnter={e=>e.currentTarget.style.opacity=".85"}
      onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
      {children}
    </button>
  );
};

const Modal = ({ title, onClose, children, wide }) => (
  <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}
    onClick={onClose}>
    <div style={{ background:"#fff", borderRadius:20, padding:32, width:"100%", maxWidth: wide ? 720 : 520, maxHeight:"90vh", overflowY:"auto" }}
      onClick={e=>e.stopPropagation()}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h2 style={{ margin:0, fontSize:18, fontWeight:800, fontFamily:"'Syne',sans-serif", color:"#1e2440" }}>{title}</h2>
        <button onClick={onClose} style={{ background:"#f1f5f9", border:"none", borderRadius:8, width:32, height:32, fontSize:18, cursor:"pointer", color:"#6b7280" }}>×</button>
      </div>
      {children}
    </div>
  </div>
);

/* ═══════════════════════════════════════════
   VIEWS
═══════════════════════════════════════════ */

/* ── DASHBOARD ────────────────────────────── */
function Dashboard({ curriculum, assessments, lessons }) {
  const totalUnits = SUBJECTS.reduce((s,sub) => s + UNITS[sub].length * CLASSES.length, 0);
  const taughtUnits = SUBJECTS.reduce((s,sub) =>
    s + CLASSES.reduce((cs,cls) => cs + UNITS[sub].filter(u => curriculum[sub]?.[cls]?.[u]?.taught).length, 0), 0);
  const currPct = Math.round(taughtUnits / totalUnits * 100);

  const avgScore = assessments.length
    ? Math.round(assessments.reduce((s,a) => s + (a.score/a.maxScore*100), 0) / assessments.length)
    : 0;

  const subjectAssessAvg = SUBJECTS.map(sub => {
    const rel = assessments.filter(a => a.subject === sub);
    return { subject: sub.slice(0,4), avg: rel.length ? Math.round(rel.reduce((s,a) => s+(a.score/a.maxScore*100),0)/rel.length) : 0 };
  });

  const lessonsByMethod = INSTRUCTION_METHODS.map(m => ({
    method: m.split("/")[0].trim(),
    count: lessons.filter(l => l.method === m).length
  })).filter(x => x.count > 0);

  const subjectCoverage = SUBJECTS.map(sub => {
    const total = UNITS[sub].length * CLASSES.length;
    const done  = CLASSES.reduce((s,cls) => s + UNITS[sub].filter(u => curriculum[sub]?.[cls]?.[u]?.taught).length, 0);
    return { subject: sub.slice(0,5), pct: Math.round(done/total*100) };
  });

  const outcomeData = Object.entries(outcomeColor).map(([o,c]) => ({
    name:o, value: lessons.filter(l=>l.outcome===o).length, color:c
  })).filter(d=>d.value>0);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:24 }}>
      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))", gap:14 }}>
        <Stat icon="📚" label="Curriculum Coverage" value={`${currPct}%`} color="#6366f1" sub={`${taughtUnits}/${totalUnits} units`} />
        <Stat icon="🎯" label="Avg Assessment Score" value={`${avgScore}%`} color="#10b981" sub={`${assessments.length} assessments`} />
        <Stat icon="📋" label="Lessons Logged" value={lessons.length} color="#f59e0b" sub={`${SUBJECTS.length} subjects`} />
        <Stat icon="👥" label="Students Tracked" value={STUDENTS.length} color="#3b82f6" sub={`${CLASSES.length} classes`} />
        <Stat icon="✅" label="Units Taught" value={taughtUnits} color="#10b981" sub="across all classes" />
      </div>

      {/* Charts row 1 */}
      <div style={{ display:"grid", gridTemplateColumns:"1.2fr 1fr", gap:18 }}>
        <Card>
          <SectionTitle accent="#6366f1">Assessment Scores by Subject</SectionTitle>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={subjectAssessAvg} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f4ff" />
              <XAxis dataKey="subject" tick={{ fontSize:12, fill:"#6b7280" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0,100]} tick={{ fontSize:11, fill:"#6b7280" }} axisLine={false} tickLine={false} />
              <Tooltip formatter={v=>[v+"%","Avg"]} contentStyle={{ borderRadius:10, border:"none", boxShadow:"0 4px 16px rgba(0,0,0,.1)", fontFamily:"'DM Sans',sans-serif" }} />
              <Bar dataKey="avg" radius={[7,7,0,0]}>
                {subjectAssessAvg.map((_,i)=><Cell key={i} fill={["#6366f1","#10b981","#f59e0b","#3b82f6","#ec4899"][i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <SectionTitle accent="#f59e0b">Lesson Outcomes</SectionTitle>
          {outcomeData.length === 0
            ? <div style={{ textAlign:"center", color:"#9ca3af", padding:40 }}>No lessons logged yet</div>
            : <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={outcomeData} cx="50%" cy="50%" innerRadius={52} outerRadius={82} paddingAngle={3} dataKey="value">
                    {outcomeData.map((e,i)=><Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius:10, border:"none", fontFamily:"'DM Sans',sans-serif" }} />
                  <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize:12 }} />
                </PieChart>
              </ResponsiveContainer>
          }
        </Card>
      </div>

      {/* Charts row 2 */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
        <Card>
          <SectionTitle accent="#10b981">Curriculum Coverage by Subject</SectionTitle>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {subjectCoverage.map((s,i) => (
              <div key={s.subject}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, fontWeight:600, color:"#1e2440", marginBottom:4 }}>
                  <span>{SUBJECTS[i]}</span>
                  <span style={{ color:gradeColor(s.pct) }}>{s.pct}%</span>
                </div>
                <div style={{ height:8, background:"#f0f4ff", borderRadius:6, overflow:"hidden" }}>
                  <div style={{ width:`${s.pct}%`, height:"100%", borderRadius:6, background:gradeColor(s.pct), transition:"width .5s ease" }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle accent="#3b82f6">Instruction Methods Used</SectionTitle>
          {lessonsByMethod.length === 0
            ? <div style={{ textAlign:"center", color:"#9ca3af", padding:40 }}>No lessons logged yet</div>
            : <ResponsiveContainer width="100%" height={200}>
                <BarChart data={lessonsByMethod} layout="vertical" barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f4ff" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize:11, fill:"#6b7280" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="method" tick={{ fontSize:11, fill:"#6b7280" }} axisLine={false} tickLine={false} width={90} />
                  <Tooltip contentStyle={{ borderRadius:10, border:"none", fontFamily:"'DM Sans',sans-serif" }} />
                  <Bar dataKey="count" radius={[0,6,6,0]} fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
          }
        </Card>
      </div>

      {/* Recent activity */}
      <Card>
        <SectionTitle accent="#ec4899">Recent Assessments</SectionTitle>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ borderBottom:"2px solid #f0f4ff" }}>
                {["Student","Subject","Type","Score","Grade","Date"].map(h=>(
                  <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11, fontWeight:700, color:"#6b7280", letterSpacing:.6 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...assessments].slice(-5).reverse().map((a,i) => {
                const student = STUDENTS.find(s=>s.id===a.student);
                const pct = Math.round(a.score/a.maxScore*100);
                return (
                  <tr key={a.id} style={{ borderBottom:"1px solid #f8faff" }}>
                    <td style={{ padding:"11px 14px", fontWeight:600, fontSize:13, color:"#1e2440" }}>{student?.name||a.student}</td>
                    <td style={{ padding:"11px 14px" }}><Tag label={a.subject} color="#6366f1" /></td>
                    <td style={{ padding:"11px 14px", fontSize:12, color:"#6b7280" }}>{a.type}</td>
                    <td style={{ padding:"11px 14px", fontWeight:800, color:gradeColor(pct), fontFamily:"'Syne',sans-serif" }}>{a.score}/{a.maxScore}</td>
                    <td style={{ padding:"11px 14px" }}><Tag label={gradeLetter(pct)} color={gradeColor(pct)} /></td>
                    <td style={{ padding:"11px 14px", fontSize:12, color:"#9ca3af" }}>{a.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ── CURRICULUM ──────────────────────────── */
function CurriculumView({ curriculum, setCurriculum }) {
  const [selSub, setSelSub] = useState(SUBJECTS[0]);
  const [selCls, setSelCls] = useState(CLASSES[0]);
  const [editCell, setEditCell] = useState(null);
  const [editForm, setEditForm] = useState({ date:"", notes:"" });

  const toggle = (unit) => {
    setCurriculum(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      next[selSub][selCls][unit].taught = !next[selSub][selCls][unit].taught;
      return next;
    });
  };

  const openEdit = (unit) => {
    setEditCell(unit);
    setEditForm({ date: curriculum[selSub][selCls][unit].date||"", notes: curriculum[selSub][selCls][unit].notes||"" });
  };

  const saveEdit = () => {
    setCurriculum(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      next[selSub][selCls][editCell].date  = editForm.date;
      next[selSub][selCls][editCell].notes = editForm.notes;
      return next;
    });
    setEditCell(null);
  };

  const units = UNITS[selSub];
  const taughtCount = units.filter(u => curriculum[selSub][selCls][u].taught).length;

  // Mark all / clear all
  const markAllTaught = (val) => {
    setCurriculum(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      units.forEach(u => { next[selSub][selCls][u].taught = val; });
      return next;
    });
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      {/* Selector bar */}
      <Card style={{ padding:"16px 24px" }}>
        <div style={{ display:"flex", gap:14, flexWrap:"wrap", alignItems:"center" }}>
          <Select label="SUBJECT" value={selSub} onChange={e=>setSelSub(e.target.value)} options={SUBJECTS} />
          <Select label="CLASS"   value={selCls} onChange={e=>setSelCls(e.target.value)} options={CLASSES} />
          <div style={{ marginLeft:"auto", display:"flex", gap:8, alignItems:"flex-end" }}>
            <Btn variant="success" onClick={()=>markAllTaught(true)}>✓ Mark All Taught</Btn>
            <Btn variant="danger"  onClick={()=>markAllTaught(false)}>✗ Clear All</Btn>
          </div>
        </div>
      </Card>

      {/* Progress summary */}
      <Card style={{ padding:"16px 24px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:13, fontWeight:700, color:"#4b5680", marginBottom:6 }}>
              {selSub} · {selCls} — {taughtCount}/{units.length} units taught
            </div>
            <div style={{ height:10, background:"#f0f4ff", borderRadius:8, overflow:"hidden" }}>
              <div style={{ width:`${(taughtCount/units.length)*100}%`, height:"100%", background:"linear-gradient(90deg,#6366f1,#10b981)", borderRadius:8, transition:"width .4s" }} />
            </div>
          </div>
          <div style={{ fontSize:22, fontWeight:800, color:"#6366f1", fontFamily:"'Syne',sans-serif" }}>
            {Math.round(taughtCount/units.length*100)}%
          </div>
        </div>
      </Card>

      {/* Units grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:14 }}>
        {units.map((unit,i) => {
          const data = curriculum[selSub][selCls][unit];
          return (
            <div key={unit} style={{
              background:"#fff", border:`2px solid ${data.taught ? "#10b98144":"#e2e8f0"}`,
              borderRadius:14, padding:"18px 20px",
              boxShadow: data.taught ? "0 4px 16px #10b98118" : "0 2px 8px rgba(0,0,0,.04)",
              transition:"all .2s"
            }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{
                    width:28, height:28, borderRadius:8, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center",
                    fontWeight:800, fontSize:12, fontFamily:"'Syne',sans-serif",
                    background: data.taught ? "#10b98120":"#f1f5f9", color: data.taught ? "#059669":"#9ca3af"
                  }}>{i+1}</div>
                  <span style={{ fontWeight:700, fontSize:14, color:"#1e2440" }}>{unit}</span>
                </div>
                <label style={{ display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
                  <input type="checkbox" checked={data.taught} onChange={()=>toggle(unit)}
                    style={{ width:18, height:18, cursor:"pointer", accentColor:"#10b981" }} />
                  <span style={{ fontSize:12, fontWeight:600, color: data.taught ? "#059669":"#9ca3af" }}>
                    {data.taught ? "Taught":"Pending"}
                  </span>
                </label>
              </div>
              {data.date && <div style={{ fontSize:11, color:"#9ca3af", marginBottom:4 }}>📅 {data.date}</div>}
              {data.notes && <div style={{ fontSize:12, color:"#6b7280", marginBottom:8, fontStyle:"italic" }}>"{data.notes}"</div>}
              <button onClick={()=>openEdit(unit)}
                style={{ background:"#f0f4ff", border:"none", borderRadius:7, padding:"5px 12px", fontSize:11, fontWeight:600, color:"#6366f1", cursor:"pointer" }}>
                ✏️ Add Notes
              </button>
            </div>
          );
        })}
      </div>

      {/* All-classes overview */}
      <Card>
        <SectionTitle accent="#6366f1">All-Class Coverage — {selSub}</SectionTitle>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ borderBottom:"2px solid #f0f4ff" }}>
                <th style={{ padding:"10px 14px", textAlign:"left", fontSize:11, fontWeight:700, color:"#6b7280", letterSpacing:.6 }}>UNIT</th>
                {CLASSES.map(c=><th key={c} style={{ padding:"10px 14px", textAlign:"center", fontSize:11, fontWeight:700, color:"#6b7280", letterSpacing:.6 }}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {units.map((unit,i)=>(
                <tr key={unit} style={{ borderBottom:"1px solid #f8faff" }}>
                  <td style={{ padding:"11px 14px", fontWeight:600, fontSize:13, color:"#1e2440" }}>{unit}</td>
                  {CLASSES.map(cls=>{
                    const taught = curriculum[selSub][cls][unit].taught;
                    return (
                      <td key={cls} style={{ padding:"11px 14px", textAlign:"center" }}>
                        <span style={{
                          display:"inline-block", width:28, height:28, borderRadius:8, lineHeight:"28px",
                          background: taught ? "#d1fae5":"#fee2e2", fontSize:14
                        }}>{taught?"✅":"❌"}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {editCell && (
        <Modal title={`Notes — ${editCell}`} onClose={()=>setEditCell(null)}>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <Input label="DATE TAUGHT" type="date" value={editForm.date} onChange={e=>setEditForm({...editForm,date:e.target.value})} />
            <Textarea label="TEACHER NOTES" value={editForm.notes} onChange={e=>setEditForm({...editForm,notes:e.target.value})} placeholder="Any notes about this unit..." />
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:20 }}>
            <Btn variant="ghost" onClick={()=>setEditCell(null)}>Cancel</Btn>
            <Btn onClick={saveEdit}>Save Notes</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ── INSTRUCTION LOG ─────────────────────── */
function InstructionView({ lessons, setLessons }) {
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState(null);
  const [filterSub, setFilterSub] = useState("All");
  const [filterCls, setFilterCls] = useState("All");
  const blank = { date:"", subject:SUBJECTS[0], class:CLASSES[0], unit:UNITS[SUBJECTS[0]][0], method:INSTRUCTION_METHODS[0], duration:45, objectives:"", outcome:"Good", notes:"" };
  const [form, setForm] = useState(blank);

  const filtered = lessons.filter(l =>
    (filterSub==="All"||l.subject===filterSub) && (filterCls==="All"||l.class===filterCls)
  );

  const openAdd = () => { setEditId(null); setForm(blank); setShowAdd(true); };
  const openEdit = (l) => { setEditId(l.id); setForm({...l}); setShowAdd(true); };

  const save = () => {
    if (editId) setLessons(lessons.map(l=>l.id===editId?{...form,id:editId}:l));
    else setLessons([...lessons,{...form,id:"L"+uid()}]);
    setShowAdd(false);
  };

  const del = (id) => { if(confirm("Delete this lesson?")) setLessons(lessons.filter(l=>l.id!==id)); };

  const unitOptions = UNITS[form.subject]||[];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <div style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems:"flex-end" }}>
        <Select label="SUBJECT" value={filterSub} onChange={e=>setFilterSub(e.target.value)} options={["All",...SUBJECTS]} />
        <Select label="CLASS"   value={filterCls} onChange={e=>setFilterCls(e.target.value)} options={["All",...CLASSES]} />
        <div style={{ marginLeft:"auto" }}>
          <Btn onClick={openAdd}>+ Log Lesson</Btn>
        </div>
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {filtered.length === 0 && (
          <Card style={{ textAlign:"center", color:"#9ca3af", padding:48 }}>No lessons logged yet. Click "+ Log Lesson" to start.</Card>
        )}
        {filtered.map(l=>(
          <Card key={l.id} style={{ padding:"18px 24px" }}>
            <div style={{ display:"flex", gap:16, alignItems:"flex-start", flexWrap:"wrap" }}>
              <div style={{ width:44, height:44, borderRadius:12, background:"#6366f118", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>
                📖
              </div>
              <div style={{ flex:1, minWidth:200 }}>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:6, alignItems:"center" }}>
                  <span style={{ fontWeight:800, fontSize:15, color:"#1e2440", fontFamily:"'Syne',sans-serif" }}>{l.unit}</span>
                  <Tag label={l.subject} color="#6366f1" />
                  <Tag label={l.class} color="#3b82f6" />
                  <Tag label={l.method} color="#f59e0b" />
                  <span style={{ fontSize:12, color:"#9ca3af" }}>{l.date}</span>
                </div>
                <div style={{ fontSize:13, color:"#4b5680", marginBottom:4 }}>🎯 {l.objectives}</div>
                {l.notes && <div style={{ fontSize:12, color:"#9ca3af", fontStyle:"italic" }}>📝 {l.notes}</div>}
              </div>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:8 }}>
                <span style={{ background:outcomeColor[l.outcome]+"20", color:outcomeColor[l.outcome], border:`1px solid ${outcomeColor[l.outcome]}44`, borderRadius:8, padding:"4px 12px", fontSize:12, fontWeight:700 }}>
                  {l.outcome}
                </span>
                <span style={{ fontSize:12, color:"#9ca3af" }}>⏱ {l.duration} min</span>
                <div style={{ display:"flex", gap:6 }}>
                  <button onClick={()=>openEdit(l)} style={{ background:"#f0f4ff", border:"none", borderRadius:7, padding:"5px 10px", fontSize:11, fontWeight:600, color:"#6366f1", cursor:"pointer" }}>Edit</button>
                  <button onClick={()=>del(l.id)} style={{ background:"#fee2e2", border:"none", borderRadius:7, padding:"5px 10px", fontSize:11, fontWeight:600, color:"#dc2626", cursor:"pointer" }}>Del</button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {showAdd && (
        <Modal title={editId?"Edit Lesson":"Log New Lesson"} onClose={()=>setShowAdd(false)} wide>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <Input label="DATE" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} />
            <Input label="DURATION (min)" type="number" value={form.duration} onChange={e=>setForm({...form,duration:parseInt(e.target.value)||45})} />
            <Select label="SUBJECT" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value,unit:UNITS[e.target.value][0]})} options={SUBJECTS} />
            <Select label="CLASS" value={form.class} onChange={e=>setForm({...form,class:e.target.value})} options={CLASSES} />
            <Select label="UNIT" value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})} options={unitOptions} />
            <Select label="INSTRUCTION METHOD" value={form.method} onChange={e=>setForm({...form,method:e.target.value})} options={INSTRUCTION_METHODS} />
            <Select label="LESSON OUTCOME" value={form.outcome} onChange={e=>setForm({...form,outcome:e.target.value})} options={["Excellent","Good","Fair","Poor"]} />
            <div />
            <div style={{ gridColumn:"1/-1" }}>
              <Textarea label="LEARNING OBJECTIVES" value={form.objectives} onChange={e=>setForm({...form,objectives:e.target.value})} placeholder="What students should learn..." />
            </div>
            <div style={{ gridColumn:"1/-1" }}>
              <Textarea label="TEACHER NOTES" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Any observations, student reactions, follow-up needed..." />
            </div>
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:20 }}>
            <Btn variant="ghost" onClick={()=>setShowAdd(false)}>Cancel</Btn>
            <Btn onClick={save}>{editId?"Save Changes":"Log Lesson"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ── ASSESSMENT TRACKER ──────────────────── */
function AssessmentView({ assessments, setAssessments }) {
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState(null);
  const [filterSub, setFilterSub] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [search, setSearch] = useState("");
  const blank = { student:STUDENTS[0].id, subject:SUBJECTS[0], type:ASSESSMENT_TYPES[0], score:0, maxScore:100, date:"", notes:"" };
  const [form, setForm] = useState(blank);

  const filtered = assessments.filter(a => {
    const student = STUDENTS.find(s=>s.id===a.student);
    return (filterSub==="All"||a.subject===filterSub)
      && (filterType==="All"||a.type===filterType)
      && (search===""||student?.name.toLowerCase().includes(search.toLowerCase())||a.subject.toLowerCase().includes(search.toLowerCase()));
  });

  const openAdd = () => { setEditId(null); setForm(blank); setShowAdd(true); };
  const openEdit = (a) => { setEditId(a.id); setForm({...a}); setShowAdd(true); };
  const del = (id) => { if(confirm("Delete assessment?")) setAssessments(assessments.filter(a=>a.id!==id)); };
  const save = () => {
    if(editId) setAssessments(assessments.map(a=>a.id===editId?{...form,id:editId}:a));
    else setAssessments([...assessments,{...form,id:"A"+uid()}]);
    setShowAdd(false);
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <div style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems:"flex-end" }}>
        <div style={{ position:"relative", flex:"1 1 180px" }}>
          <span style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", color:"#9ca3af" }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search student or subject…"
            style={{ width:"100%", padding:"9px 12px 9px 32px", borderRadius:9, border:"1.5px solid #e2e8f0", fontSize:13, fontFamily:"'DM Sans',sans-serif", outline:"none", background:"#f8faff", color:"#1e2440" }} />
        </div>
        <Select label="SUBJECT" value={filterSub} onChange={e=>setFilterSub(e.target.value)} options={["All",...SUBJECTS]} />
        <Select label="TYPE"    value={filterType} onChange={e=>setFilterType(e.target.value)} options={["All",...ASSESSMENT_TYPES]} />
        <Btn onClick={openAdd}>+ Add Assessment</Btn>
      </div>

      <Card>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ borderBottom:"2px solid #f0f4ff" }}>
                {["Student","Class","Subject","Type","Score","Grade","Date","Notes","Actions"].map(h=>(
                  <th key={h} style={{ padding:"11px 14px", textAlign:"left", fontSize:11, fontWeight:700, color:"#6b7280", letterSpacing:.6, whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((a,i)=>{
                const student = STUDENTS.find(s=>s.id===a.student);
                const pct = Math.round(a.score/a.maxScore*100);
                const gc = gradeColor(pct);
                return (
                  <tr key={a.id} style={{ borderBottom:"1px solid #f8faff", transition:"background .1s" }}
                    onMouseEnter={e=>e.currentTarget.style.background="#f8faff"}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <td style={{ padding:"12px 14px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                        <div style={{ width:30, height:30, borderRadius:8, background:`hsl(${parseInt(a.student.slice(-3))*7},50%,88%)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:`hsl(${parseInt(a.student.slice(-3))*7},50%,30%)`, flexShrink:0 }}>
                          {student?.name[0]}
                        </div>
                        <span style={{ fontWeight:600, fontSize:13, color:"#1e2440" }}>{student?.name||a.student}</span>
                      </div>
                    </td>
                    <td style={{ padding:"12px 14px" }}><Tag label={student?.class||"—"} color="#3b82f6" /></td>
                    <td style={{ padding:"12px 14px" }}><Tag label={a.subject} color="#6366f1" /></td>
                    <td style={{ padding:"12px 14px", fontSize:12, color:"#6b7280" }}>{a.type}</td>
                    <td style={{ padding:"12px 14px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <div style={{ flex:1, height:6, background:"#f0f4ff", borderRadius:4, minWidth:50 }}>
                          <div style={{ width:`${pct}%`, height:"100%", borderRadius:4, background:gc }} />
                        </div>
                        <span style={{ fontWeight:800, color:gc, fontSize:13, minWidth:36, fontFamily:"'Syne',sans-serif" }}>{a.score}/{a.maxScore}</span>
                      </div>
                    </td>
                    <td style={{ padding:"12px 14px" }}><Tag label={gradeLetter(pct)} color={gc} /></td>
                    <td style={{ padding:"12px 14px", fontSize:12, color:"#9ca3af", whiteSpace:"nowrap" }}>{a.date}</td>
                    <td style={{ padding:"12px 14px", fontSize:12, color:"#6b7280", maxWidth:140, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{a.notes||"—"}</td>
                    <td style={{ padding:"12px 14px" }}>
                      <div style={{ display:"flex", gap:5 }}>
                        <button onClick={()=>openEdit(a)} style={{ background:"#f0f4ff", border:"none", borderRadius:7, padding:"5px 10px", fontSize:11, fontWeight:600, color:"#6366f1", cursor:"pointer" }}>Edit</button>
                        <button onClick={()=>del(a.id)} style={{ background:"#fee2e2", border:"none", borderRadius:7, padding:"5px 10px", fontSize:11, fontWeight:600, color:"#dc2626", cursor:"pointer" }}>Del</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length===0 && <tr><td colSpan={9} style={{ padding:40, textAlign:"center", color:"#9ca3af" }}>No assessments found</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      {showAdd && (
        <Modal title={editId?"Edit Assessment":"Add Assessment"} onClose={()=>setShowAdd(false)} wide>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <Select label="STUDENT" value={form.student} onChange={e=>setForm({...form,student:e.target.value})}
              options={STUDENTS.map(s=>({v:s.id,l:`${s.name} (${s.class})`}))} />
            <Select label="SUBJECT" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} options={SUBJECTS} />
            <Select label="ASSESSMENT TYPE" value={form.type} onChange={e=>setForm({...form,type:e.target.value})} options={ASSESSMENT_TYPES} />
            <Input label="DATE" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} />
            <Input label="SCORE" type="number" value={form.score} onChange={e=>setForm({...form,score:parseInt(e.target.value)||0})} />
            <Input label="MAX SCORE" type="number" value={form.maxScore} onChange={e=>setForm({...form,maxScore:parseInt(e.target.value)||100})} />
            <div style={{ gridColumn:"1/-1" }}>
              <Textarea label="TEACHER NOTES" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Feedback, observations..." />
            </div>
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:20 }}>
            <Btn variant="ghost" onClick={()=>setShowAdd(false)}>Cancel</Btn>
            <Btn onClick={save}>{editId?"Save Changes":"Add Assessment"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ── STUDENT PROGRESS ────────────────────── */
function StudentProgressView({ assessments, curriculum, lessons }) {
  const [selStudent, setSelStudent] = useState(STUDENTS[0].id);
  const student = STUDENTS.find(s=>s.id===selStudent);

  const studentAssessments = assessments.filter(a=>a.student===selStudent);
  const avg = studentAssessments.length
    ? Math.round(studentAssessments.reduce((s,a)=>s+a.score/a.maxScore*100,0)/studentAssessments.length)
    : 0;

  const bySubject = SUBJECTS.map(sub => {
    const rel = studentAssessments.filter(a=>a.subject===sub);
    return { subject:sub.slice(0,5), avg: rel.length ? Math.round(rel.reduce((s,a)=>s+a.score/a.maxScore*100,0)/rel.length):0, count:rel.length };
  }).filter(x=>x.count>0);

  const trend = [...studentAssessments].sort((a,b)=>a.date.localeCompare(b.date)).map((a,i)=>({
    i: i+1, score: Math.round(a.score/a.maxScore*100), subject: a.subject.slice(0,4), type: a.type
  }));

  const subjectCov = SUBJECTS.map(sub=>{
    const classUnits = UNITS[sub];
    const cls = student?.class||CLASSES[0];
    const taught = classUnits.filter(u=>curriculum[sub]?.[cls]?.[u]?.taught).length;
    return { subject:sub, taught, total:classUnits.length, pct:Math.round(taught/classUnits.length*100) };
  });

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      {/* Student selector */}
      <Card style={{ padding:"16px 24px" }}>
        <div style={{ display:"flex", gap:14, alignItems:"center", flexWrap:"wrap" }}>
          <Select label="SELECT STUDENT" value={selStudent} onChange={e=>setSelStudent(e.target.value)}
            options={STUDENTS.map(s=>({v:s.id,l:`${s.name} — ${s.class}`}))} style={{ minWidth:260 }} />
          <div style={{ marginLeft:"auto", display:"flex", gap:10 }}>
            <Tag label={student?.class||""} color="#3b82f6" />
            <Tag label={`Avg: ${avg}%`} color={gradeColor(avg)} />
            <Tag label={gradeLetter(avg)} color={gradeColor(avg)} />
          </div>
        </div>
      </Card>

      {/* Student header */}
      <Card style={{ background:"linear-gradient(135deg,#6366f1,#4f46e5)", border:"none", padding:"24px 28px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:20, flexWrap:"wrap" }}>
          <div style={{ width:60, height:60, borderRadius:16, background:"rgba(255,255,255,.2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, fontWeight:800, color:"#fff", fontFamily:"'Syne',sans-serif" }}>
            {student?.name[0]}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:22, fontWeight:800, color:"#fff", fontFamily:"'Syne',sans-serif" }}>{student?.name}</div>
            <div style={{ fontSize:13, color:"rgba(255,255,255,.7)", marginTop:3 }}>{student?.id} · {student?.class}</div>
          </div>
          <div style={{ display:"flex", gap:20 }}>
            {[["Overall Avg",`${avg}%`],["Assessments",studentAssessments.length],["Grade",gradeLetter(avg)]].map(([l,v])=>(
              <div key={l} style={{ textAlign:"center" }}>
                <div style={{ fontSize:24, fontWeight:800, color:"#fff", fontFamily:"'Syne',sans-serif" }}>{v}</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,.6)" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Charts */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
        <Card>
          <SectionTitle accent="#6366f1">Score Trend</SectionTitle>
          {trend.length===0
            ? <div style={{ textAlign:"center", color:"#9ca3af", padding:40 }}>No assessments yet</div>
            : <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={.25} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f4ff" />
                  <XAxis dataKey="i" tick={{ fontSize:11, fill:"#6b7280" }} axisLine={false} tickLine={false} label={{ value:"Assessment #", position:"insideBottom", offset:-2, fontSize:10, fill:"#9ca3af" }} />
                  <YAxis domain={[0,100]} tick={{ fontSize:11, fill:"#6b7280" }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={v=>[v+"%","Score"]} labelFormatter={v=>`Assessment #${v}`}
                    contentStyle={{ borderRadius:10, border:"none", boxShadow:"0 4px 16px rgba(0,0,0,.1)", fontFamily:"'DM Sans',sans-serif" }} />
                  <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} fill="url(#tg)" dot={{ r:5, fill:"#6366f1" }} />
                </AreaChart>
              </ResponsiveContainer>
          }
        </Card>

        <Card>
          <SectionTitle accent="#10b981">Performance by Subject</SectionTitle>
          {bySubject.length===0
            ? <div style={{ textAlign:"center", color:"#9ca3af", padding:40 }}>No assessments yet</div>
            : <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={bySubject}>
                  <PolarGrid stroke="#e8edf8" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize:11, fill:"#6b7280" }} />
                  <PolarRadiusAxis domain={[0,100]} tick={{ fontSize:9, fill:"#c5cde8" }} />
                  <Radar dataKey="avg" stroke="#6366f1" fill="#6366f1" fillOpacity={.2} strokeWidth={2} />
                  <Tooltip formatter={v=>[v+"%","Avg"]} contentStyle={{ borderRadius:10, border:"none", fontFamily:"'DM Sans',sans-serif" }} />
                </RadarChart>
              </ResponsiveContainer>
          }
        </Card>
      </div>

      {/* Curriculum coverage for student's class */}
      <Card>
        <SectionTitle accent="#f59e0b">Curriculum Coverage — {student?.class}</SectionTitle>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:12 }}>
          {subjectCov.map(s=>(
            <div key={s.subject} style={{ background:"#f8faff", borderRadius:12, padding:"14px 18px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                <span style={{ fontWeight:700, fontSize:13, color:"#1e2440" }}>{s.subject}</span>
                <span style={{ fontWeight:800, color:gradeColor(s.pct), fontSize:13 }}>{s.pct}%</span>
              </div>
              <div style={{ height:7, background:"#e8edf8", borderRadius:6, overflow:"hidden" }}>
                <div style={{ width:`${s.pct}%`, height:"100%", background:gradeColor(s.pct), borderRadius:6, transition:"width .4s" }} />
              </div>
              <div style={{ fontSize:11, color:"#9ca3af", marginTop:5 }}>{s.taught}/{s.total} units taught</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Assessment history */}
      <Card>
        <SectionTitle accent="#3b82f6">Assessment History</SectionTitle>
        {studentAssessments.length===0
          ? <div style={{ textAlign:"center", color:"#9ca3af", padding:32 }}>No assessments recorded</div>
          : <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ borderBottom:"2px solid #f0f4ff" }}>
                    {["Subject","Type","Score","Grade","Date","Notes"].map(h=>(
                      <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11, fontWeight:700, color:"#6b7280", letterSpacing:.6 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...studentAssessments].sort((a,b)=>b.date.localeCompare(a.date)).map(a=>{
                    const pct = Math.round(a.score/a.maxScore*100);
                    const gc = gradeColor(pct);
                    return (
                      <tr key={a.id} style={{ borderBottom:"1px solid #f8faff" }}>
                        <td style={{ padding:"11px 14px" }}><Tag label={a.subject} color="#6366f1" /></td>
                        <td style={{ padding:"11px 14px", fontSize:12, color:"#6b7280" }}>{a.type}</td>
                        <td style={{ padding:"11px 14px", fontWeight:800, color:gc, fontFamily:"'Syne',sans-serif" }}>{a.score}/{a.maxScore} ({pct}%)</td>
                        <td style={{ padding:"11px 14px" }}><Tag label={gradeLetter(pct)} color={gc} /></td>
                        <td style={{ padding:"11px 14px", fontSize:12, color:"#9ca3af" }}>{a.date}</td>
                        <td style={{ padding:"11px 14px", fontSize:12, color:"#6b7280" }}>{a.notes||"—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
        }
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════ */
export default function App() {
  const [curriculum,   setCurriculum]   = useState(mkCurriculum);
  const [assessments,  setAssessments]  = useState(mkAssessments);
  const [lessons,      setLessons]      = useState(mkLessons);
  const [view, setView] = useState("dashboard");

  // Persist
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage?.get("cia_tracker_v1");
        if (r?.value) {
          const d = JSON.parse(r.value);
          if (d.curriculum)  setCurriculum(d.curriculum);
          if (d.assessments) setAssessments(d.assessments);
          if (d.lessons)     setLessons(d.lessons);
        }
      } catch {}
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try { await window.storage?.set("cia_tracker_v1", JSON.stringify({ curriculum, assessments, lessons })); } catch {}
    })();
  }, [curriculum, assessments, lessons]);

  const NAV = [
    { id:"dashboard", icon:"⬛", label:"Dashboard",        accent:"#6366f1" },
    { id:"curriculum",icon:"📚", label:"Curriculum",        accent:"#10b981" },
    { id:"instruction",icon:"🎯",label:"Instruction Log",   accent:"#f59e0b" },
    { id:"assessment", icon:"📝",label:"Assessment Tracker",accent:"#3b82f6" },
    { id:"progress",   icon:"📈",label:"Student Progress",  accent:"#ec4899" },
  ];

  const activeNav = NAV.find(n=>n.id===view);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin:0; padding:0; }
        body { background:#f4f6ff; font-family:'DM Sans',sans-serif; color:#1e2440; }
        ::-webkit-scrollbar { width:5px; height:5px; }
        ::-webkit-scrollbar-track { background:#f0f4ff; }
        ::-webkit-scrollbar-thumb { background:#c5cde8; border-radius:3px; }
        select option { background:#fff; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .fade { animation: fadeUp .3s ease both; }
      `}</style>

      <div style={{ display:"flex", minHeight:"100vh", background:"#f4f6ff" }}>
        {/* Sidebar */}
        <aside style={{ width:220, background:"#fff", borderRight:"1px solid #e8edf8", display:"flex", flexDirection:"column", padding:"24px 0", flexShrink:0, position:"sticky", top:0, height:"100vh", overflowY:"auto" }}>
          {/* Logo */}
          <div style={{ padding:"0 20px 28px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#6366f1,#4f46e5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🎓</div>
              <div>
                <div style={{ fontSize:16, fontWeight:800, fontFamily:"'Syne',sans-serif", color:"#1e2440" }}>CIA Tracker</div>
                <div style={{ fontSize:10, color:"#9ca3af", fontWeight:500 }}>Curriculum · Instruction · Assessment</div>
              </div>
            </div>
          </div>

          <nav style={{ display:"flex", flexDirection:"column", gap:2, padding:"0 10px" }}>
            {NAV.map(n=>(
              <button key={n.id} onClick={()=>setView(n.id)} style={{
                display:"flex", alignItems:"center", gap:10, padding:"10px 14px",
                borderRadius:10, border:"none", cursor:"pointer", transition:"all .15s",
                fontFamily:"'DM Sans',sans-serif", fontSize:13, fontWeight: view===n.id ? 700 : 500,
                background: view===n.id ? n.accent+"15":"transparent",
                color: view===n.id ? n.accent : "#6b7280",
                borderLeft: `3px solid ${view===n.id ? n.accent:"transparent"}`
              }}>
                <span style={{ fontSize:15 }}>{n.icon}</span>
                {n.label}
              </button>
            ))}
          </nav>

          <div style={{ marginTop:"auto", padding:"20px 20px 0", borderTop:"1px solid #e8edf8" }}>
            <div style={{ fontSize:11, color:"#9ca3af", marginBottom:10, fontWeight:600, letterSpacing:.5 }}>QUICK STATS</div>
            {[
              ["Students", STUDENTS.length, "#3b82f6"],
              ["Assessments", assessments.length, "#6366f1"],
              ["Lessons", lessons.length, "#f59e0b"],
            ].map(([l,v,c])=>(
              <div key={l} style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:6 }}>
                <span style={{ color:"#6b7280" }}>{l}</span>
                <span style={{ fontWeight:800, color:c, fontFamily:"'Syne',sans-serif" }}>{v}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main */}
        <main style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
          {/* Topbar */}
          <header style={{ background:"#fff", borderBottom:"1px solid #e8edf8", padding:"16px 32px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100 }}>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:6, height:22, borderRadius:3, background:activeNav?.accent }} />
                <h1 style={{ fontSize:20, fontWeight:800, fontFamily:"'Syne',sans-serif", color:"#1e2440" }}>{activeNav?.label}</h1>
              </div>
              <div style={{ fontSize:12, color:"#9ca3af", marginTop:2 }}>
                {new Date().toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
              </div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontWeight:700, fontSize:13, color:"#1e2440" }}>Teacher Dashboard</div>
                <div style={{ fontSize:11, color:"#9ca3af" }}>{CLASSES.length} classes · {STUDENTS.length} students</div>
              </div>
              <div style={{ width:38, height:38, borderRadius:11, background:"linear-gradient(135deg,#6366f1,#4f46e5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, color:"#fff", fontWeight:800 }}>T</div>
            </div>
          </header>

          {/* Content */}
          <div className="fade" style={{ flex:1, padding:"28px 32px", overflowY:"auto" }}>
            {view==="dashboard"   && <Dashboard curriculum={curriculum} assessments={assessments} lessons={lessons} />}
            {view==="curriculum"  && <CurriculumView curriculum={curriculum} setCurriculum={setCurriculum} />}
            {view==="instruction" && <InstructionView lessons={lessons} setLessons={setLessons} />}
            {view==="assessment"  && <AssessmentView assessments={assessments} setAssessments={setAssessments} />}
            {view==="progress"    && <StudentProgressView assessments={assessments} curriculum={curriculum} lessons={lessons} />}
          </div>
        </main>
      </div>
    </>
  );
}
