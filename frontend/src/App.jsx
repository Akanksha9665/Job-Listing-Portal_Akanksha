import { useState, useEffect, useRef } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

function App() {
  const [user, setUser] = useState(null)
  const [isLoginMode, setIsLoginMode] = useState(true)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [darkMode, setDarkMode] = useState(false)

  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [recommendedJobs, setRecommendedJobs] = useState([])

  const [view, setView] = useState('list')
  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: '',
    salary: '',
    skillsRequired: '',
    jobType: 'Full Time',
    experience: 'Fresher',
    vacancies: 10,
  })
  const [file, setFile] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [inputValue, setInputValue] = useState('')
  const [formData, setFormData] = useState({
    email: '',
    mobile: '',
    location: '',
    address: '',
    skills: '',
  })
  const [selectedJob, setSelectedJob] = useState(null)

  const [emailModal, setEmailModal] = useState(null)
  const [isSending, setIsSending] = useState(false)
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [matchData, setMatchData] = useState(null)

  const [filterStatus, setFilterStatus] = useState('All')
  const [lastSeenCount, setLastSeenCount] = useState(0)

  const [locationFilter, setLocationFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [expFilter, setExpFilter] = useState('All')

  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20
  const [savedJobs, setSavedJobs] = useState([])

  // INTERVIEW SCHEDULING
  const [interviews, setInterviews] = useState([])
  const [interviewModal, setInterviewModal] = useState(null)
  const [isSavingInterview, setIsSavingInterview] = useState(false)

  // --- LIVE CHAT STATE ---
  const [chatModal, setChatModal] = useState(null)
  const [chatMessage, setChatMessage] = useState('')
  const chatEndRef = useRef(null)

  useEffect(() => {
    fetchJobs()
    if (user) {
      fetchApplications()
      fetchInterviews()
      if (user.role === 'student') fetchRecommendations()
    }
  }, [user])

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [applications, chatModal])

  // --- REAL-TIME CHAT AUTO REFRESH ---
  useEffect(() => {
    let interval;
    if (chatModal) {
      interval = setInterval(() => fetchApplications(), 3000);
    }
    return () => clearInterval(interval);
  }, [chatModal]);

  const getSmartSkills = (title) => {
    const t = (title || '').toLowerCase()
    if (t.includes('product manager')) return ['Product Strategy', 'Agile', 'User Research', 'Jira', 'Roadmapping']
    if (t.includes('project manager')) return ['Project Management', 'Risk Management', 'Agile', 'Scrum', 'Communication']
    if (t.includes('business analyst')) return ['SQL', 'Tableau', 'Data Analysis', 'Requirements Gathering', 'Excel']
    if (t.includes('marketing')) return ['SEO', 'Content Strategy', 'Google Analytics', 'Social Media', 'Copywriting']
    if (t.includes('hr') || t.includes('human resource')) return ['Recruitment', 'Employee Relations', 'Communication', 'Sourcing']
    if (t.includes('sales')) return ['CRM', 'Negotiation', 'Lead Generation', 'Communication', 'Salesforce']
    if (t.includes('frontend') || t.includes('react') || t.includes('ui')) return ['React.js', 'Tailwind CSS', 'JavaScript', 'HTML5', 'Redux']
    if (t.includes('backend') || t.includes('node') || t.includes('api')) return ['Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'SQL']
    if (t.includes('full') || t.includes('stack') || t.includes('mern')) return ['React.js', 'Node.js', 'MongoDB', 'Express.js', 'JavaScript']
    if (t.includes('devops') || t.includes('cloud') || t.includes('aws')) return ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Linux']
    if (t.includes('data scientist') || t.includes('ai') || t.includes('machine') || t.includes('learning')) return ['Python', 'TensorFlow', 'Pandas', 'Machine Learning', 'SQL']
    if (t.includes('data analyst')) return ['SQL', 'Excel', 'PowerBI', 'Python', 'Data Visualization']
    if (t.includes('cyber') || t.includes('security')) return ['Network Security', 'Ethical Hacking', 'Linux', 'Python', 'Cryptography']
    if (t.includes('designer') || t.includes('ux')) return ['Figma', 'Adobe XD', 'Wireframing', 'Prototyping', 'User Research']
    if (t.includes('qa') || t.includes('test')) return ['Selenium', 'Manual Testing', 'Java', 'Jira', 'Bug Tracking']
    if (t.includes('java')) return ['Java', 'Spring Boot', 'Hibernate', 'Microservices', 'SQL']
    if (t.includes('mobile') || t.includes('android') || t.includes('ios')) return ['React Native', 'Flutter', 'Firebase', 'Mobile Dev']
    return ['Communication', 'Problem Solving', 'Teamwork', 'Time Management']
  }

  const enrichJobData = (job) => {
    const types = ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelance']
    const exps = ['Fresher', '0-1 Years', '1-3 Years', '3-5 Years', '5+ Years', 'Expert']
    let finalSkills = job.skillsRequired
    if (!finalSkills || finalSkills.length === 0) finalSkills = getSmartSkills(job.title)
    return {
      ...job,
      jobType: job.jobType || job.type || types[Math.floor(Math.random() * types.length)],
      experience: job.experience || job.exp || exps[Math.floor(Math.random() * exps.length)],
      salary: job.salary || 'Not Disclosed',
      skillsRequired: finalSkills,
      aiScore: job.aiScore || 0,
    }
  }

  const fetchRecommendations = () => {
    if (!user) return
    fetch(`http://localhost:5000/recommendations/${user._id || user.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRecommendedJobs(data.map(enrichJobData))
      })
      .catch((err) => console.error(err))
  }

  const fetchJobs = () => {
    fetch('http://localhost:5000/jobs')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const enrichedJobs = data.map((job) => {
            const baseEnriched = enrichJobData(job)
            const dummyReviews = [{ user: 'Amit S.', rating: 5, comment: 'Great culture!' }]
            return {
              ...baseEnriched,
              reviews: job.reviews && job.reviews.length > 0 ? job.reviews : dummyReviews,
              vacancies: job.vacancies || Math.floor(Math.random() * 50) + 5,
              description: job.description || `We are looking for a passionate ${job.title} to join our team at ${job.company}.`,
            }
          })
          setJobs(enrichedJobs)
        }
      })
      .catch(() => console.error('Error fetching jobs'))
  }

  const fetchApplications = () => {
    fetch('http://localhost:5000/applications')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setApplications(data)
      })
      .catch(() => console.error('Error fetching applications'))
  }

  // --- LIVE DATABASE CHAT FUNCTIONS ---
  const openChat = (app) => {
    setChatModal(app);
  }

  const sendMessage = async () => {
    if (!chatMessage.trim()) return
    const newMessage = {
      sender: user.role === 'admin' ? 'Recruiter' : user.username,
      text: chatMessage,
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    }

    setChatMessage(''); 

    // Optimistic UI Update
    setApplications(prevApps => prevApps.map(app => {
      if (app._id === chatModal._id) {
        return { ...app, messages: [...(app.messages || []), newMessage] };
      }
      return app;
    }));

    try {
      const res = await fetch(`http://localhost:5000/applications/${chatModal._id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMessage)
      });
      if (res.ok) fetchApplications(); 
    } catch (err) {
      console.error("Failed to send message", err);
    }
  }

  // INTERVIEWS (API calls)
  const fetchInterviews = () => {
    if (!user) return
    fetch(`http://localhost:5000/interviews?userId=${user._id || user.id}&role=${user.role}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setInterviews(data)
        else setInterviews([])
      })
      .catch(() => setInterviews([]))
  }

  const getInterviewForApp = (appId) => {
    return interviews.find((i) => String(i.applicationId) === String(appId))
  }

  const openInterviewModal = (app) => {
    const existing = getInterviewForApp(app._id)
    setInterviewModal({
      app,
      interviewId: existing?._id || null,
      dateTime: existing?.dateTime ? new Date(existing.dateTime).toISOString().slice(0, 16) : '',
      mode: existing?.mode || 'Online',
      meetingLink: existing?.meetingLink || '',
      venue: existing?.venue || '',
      interviewer: existing?.interviewer || user?.username || '',
      notes: existing?.notes || '',
    })
  }

  const saveInterview = async () => {
    if (!interviewModal) return
    const { app, interviewId, dateTime, mode, meetingLink, venue, interviewer, notes } = interviewModal

    if (!dateTime) return alert('Please select interview date & time')
    if (mode === 'Online' && !meetingLink) return alert('Please add meeting link for Online interview')
    if (mode === 'Offline' && !venue) return alert('Please add venue for Offline interview')

    setIsSavingInterview(true)
    try {
      const payload = {
        applicationId: app._id,
        jobId: app.jobId,
        studentId: app.studentId,
        studentName: app.studentName,
        jobTitle: app.jobTitle,
        company: app.company,
        dateTime: new Date(dateTime).toISOString(),
        mode,
        meetingLink,
        venue,
        interviewer,
        notes,
        status: 'Scheduled',
        candidateResponse: 'Pending',
      }

      const url = interviewId ? `http://localhost:5000/interviews/${interviewId}` : `http://localhost:5000/interviews`
      const method = interviewId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok || data?.success === false) {
        alert(data?.message || 'Failed to save interview')
      } else {
        alert(interviewId ? 'Interview updated ✅' : 'Interview scheduled ✅')
        setInterviewModal(null)
        fetchInterviews()
      }
    } catch {
      alert('Server error while saving interview')
    } finally {
      setIsSavingInterview(false)
    }
  }

  const updateCandidateResponse = async (interviewId, candidateResponse) => {
    try {
      const res = await fetch(`http://localhost:5000/interviews/${interviewId}/candidate-response`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateResponse }),
      })
      const data = await res.json()
      if (!res.ok || data?.success === false) alert(data?.message || 'Failed to update response')
      else fetchInterviews()
    } catch {
      alert('Server error while updating response')
    }
  }

  const cancelInterview = async (interviewId) => {
    if (!window.confirm('Cancel this interview?')) return
    try {
      const res = await fetch(`http://localhost:5000/interviews/${interviewId}/cancel`, { method: 'PUT' })
      const data = await res.json()
      if (!res.ok || data?.success === false) alert(data?.message || 'Failed to cancel')
      else fetchInterviews()
    } catch {
      alert('Server error while cancelling')
    }
  }

  const handleLogin = async () => {
    try {
      const res = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (data.success) {
        setUser({ ...data })
        setSavedJobs(data.savedJobs || [])
        setFormData({
          email: data.email || '',
          mobile: data.mobile || '',
          location: data.location || '',
          address: data.address || '',
          skills: data.skills ? data.skills.join(', ') : '',
        })
        setView('list')
      } else {
        alert(data.message)
      }
    } catch {
      alert('Server connection failed')
    }
  }

  const handleRegister = async () => {
    const res = await fetch('http://localhost:5000/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, role }),
    })
    if (res.ok) {
      alert('Registration successful.')
      setIsLoginMode(true)
    } else {
      alert('User already exists')
    }
  }

  const handleUpload = async () => {
    if (!file) return alert('Please select a PDF file first')
    const formDataUpload = new FormData()
    formDataUpload.append('resume', file)
    formDataUpload.append('username', user.username)
    try {
      alert('Uploading...')
      const res = await fetch('http://localhost:5000/upload', { method: 'POST', body: formDataUpload })
      const data = await res.json()
      alert(data.message)
      setUser({ ...user, resumeUrl: data.url, skills: data.skills })
      setFormData((prev) => ({ ...prev, skills: data.skills.join(', ') }))
    } catch {
      alert('Upload failed')
    }
  }

  const handleSaveProfile = async () => {
    const skillsArray = formData.skills
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s)
    const res = await fetch('http://localhost:5000/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: user.username,
        email: formData.email,
        mobile: formData.mobile,
        location: formData.location,
        address: formData.address,
        skills: skillsArray,
      }),
    })
    const data = await res.json()
    if (data.success) {
      alert('Profile Updated')
      setUser(data.user)
    }
  }

  const handleApply = async (job) => {
    if (!user.resumeUrl) return alert('Please upload your resume in Profile first')
    try {
      const analysisRes = await fetch('http://localhost:5000/analyze-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id || user._id, jobId: job._id }),
      })
      const analysisData = await analysisRes.json()

      const res = await fetch('http://localhost:5000/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user.id || user._id,
          studentName: user.username,
          jobTitle: job.title,
          company: job.company,
          jobId: job._id,
          requiredSkills: job.skillsRequired,
        }),
      })
      const responseData = await res.json()

      if (responseData.success) {
        setMatchData({
          score: analysisData.score,
          company: job.company,
          breakdown: {
            matched: analysisData.matchedSkills,
            missing: analysisData.missingSkills,
            hasResume: analysisData.resumeBonus > 0,
          },
        })
        fetchApplications()
        fetchInterviews() 
      } else {
        alert(responseData.message)
      }
    } catch (err) {
      console.error('Apply Error', err)
    }
  }

  const handleSubmitReview = async () => {
    if (!reviewText) return alert('Please write a comment')
    try {
      const res = await fetch(`http://localhost:5000/jobs/${selectedJob._id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: user.username, rating: parseInt(reviewRating), comment: reviewText }),
      })
      const data = await res.json()
      if (res.ok) {
        setSelectedJob({ ...selectedJob, reviews: data.reviews })
        setReviewText('')
        alert('Review added!')
        fetchJobs()
      }
    } catch {
      alert('Failed to submit review')
    }
  }

  const updateStatus = async (id, status) => {
    await fetch(`http://localhost:5000/applications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    fetchApplications()
  }

  const handleWithdraw = async (id) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return
    await fetch(`http://localhost:5000/applications/${id}`, { method: 'DELETE' })
    alert('Application Withdrawn')
    fetchApplications()
    fetchInterviews()
  }

  const openJobDetails = (jobId) => {
    const foundJob = jobs.find((j) => j._id === jobId)
    if (foundJob) setSelectedJob(foundJob)
    else alert('This job post has been deleted by the Admin')
  }

  const openEmailModal = (app) => {
    let subject = `Update on your application for ${app.jobTitle}`
    let body = ''
    if (app.status === 'Hired') {
      body = `Dear ${app.studentName},\n\nWe are pleased to inform you that you have been HIRED for the position of ${app.jobTitle} at ${app.company}.\n\nCongratulations!\n\nBest Regards,\nHR Team`
    } else if (app.status === 'Rejected') {
      body = `Dear ${app.studentName},\n\nThank you for your interest in the ${app.jobTitle} position at ${app.company}.\n\nAfter careful consideration, we regret to inform you that we have decided to move forward with other candidates.\n\nBest Regards,\nHR Team`
    } else {
      body = `Dear ${app.studentName},\n\nThank you for applying for the ${app.jobTitle} position at ${app.company}.\n\nYour application is currently under review.\n\nBest Regards,\nHR Team`
    }
    setEmailModal({
      ...app,
      studentEmail: `${app.studentName.replace(/\s+/g, '.').toLowerCase()}@gmail.com`,
      emailSubject: subject,
      emailBody: body,
    })
  }

  const handleSendEmail = () => {
    setIsSending(true)
    setTimeout(() => {
      setIsSending(false)
      setEmailModal(null)
      alert(`✅ Email sent successfully to ${emailModal.studentEmail}`)
    }, 1500)
  }

  const exportToCSV = () => {
    if (finalFilteredApps.length === 0) return alert('No data to export')
    let csvContent = 'data:text/csv;charset=utf-8,Candidate Name,Job Title,Status,Match Score\n'
    finalFilteredApps.forEach((app) => {
      csvContent += `${app.studentName},${app.jobTitle},${app.status},${app.aiScore}%\n`
    })
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', 'recruitment_report.csv')
    document.body.appendChild(link)
    link.click()
  }

  const toggleSave = async (jobId, e) => {
    e.stopPropagation()
    let newSavedList = []
    if (savedJobs.includes(jobId)) newSavedList = savedJobs.filter((id) => id !== jobId)
    else newSavedList = [...savedJobs, jobId]
    setSavedJobs(newSavedList)
    try {
      await fetch('http://localhost:5000/toggle-save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id || user.id, jobId }),
      })
    } catch (err) {
      console.error('Failed to sync save', err)
    }
  }

  const jobsToDisplay = view === 'recommended' ? recommendedJobs : jobs

  const filteredJobs = jobsToDisplay.filter((job) => {
    if (view === 'saved' && !savedJobs.includes(job._id)) return false
    const matchesSearch =
      (job.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (job.company || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLoc = locationFilter === 'All' || job.location.includes(locationFilter)
    const matchesType = typeFilter === 'All' || job.jobType === typeFilter
    const matchesExp = expFilter === 'All' || job.experience === expFilter
    return matchesSearch && matchesLoc && matchesType && matchesExp
  })

  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentJobs = filteredJobs.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage)

  const uniqueLocations = ['All', ...new Set(jobs.map((j) => j.location))]
  const uniqueTypes = ['All', ...new Set(jobs.map((j) => j.jobType))]
  const uniqueExps = ['All', ...new Set(jobs.map((j) => j.experience))]

  const activeJobIds = jobs.map((j) => String(j._id))
  const studentApps = applications.filter((app) => app.studentName === user?.username)
  const displayedApplications = user?.role === 'admin' ? applications.filter((app) => activeJobIds.includes(String(app.jobId))) : studentApps

  const finalFilteredApps = displayedApplications.filter((app) => {
    if (filterStatus === 'All') return true
    if (filterStatus === 'Pending') return app.status === 'Applied'
    return app.status === filterStatus
  })

  const getAppCount = (jobId) => applications.filter((app) => app.jobId === jobId).length

  const hasApplied = (jobId) => {
    if (!applications || !user) return false
    return applications.some(
      (app) => String(app.jobId) === String(jobId) && String(app.studentId) === String(user._id || user.id)
    )
  }

  const getAvgRating = (reviews) => {
    if (!reviews || reviews.length === 0) return 0
    const total = reviews.reduce((acc, curr) => acc + parseInt(curr.rating), 0)
    return (total / reviews.length).toFixed(1)
  }

  const currentUpdateCount = studentApps.filter((app) => app.status !== 'Applied').length
  const showBadge = user?.role === 'student' && currentUpdateCount > lastSeenCount
  const badgeCount = currentUpdateCount - lastSeenCount
  const handleBellClick = () => {
    setLastSeenCount(currentUpdateCount)
    setView('applications')
  }

  const totalApps = displayedApplications.length
  const hiredCount = displayedApplications.filter((a) => a.status === 'Hired').length
  const rejectedCount = displayedApplications.filter((a) => a.status === 'Rejected').length
  const pendingCount = displayedApplications.filter((a) => a.status === 'Applied').length

  const pieData = [
    { name: 'Hired', value: hiredCount, color: '#10b981' },
    { name: 'Rejected', value: rejectedCount, color: '#ef4444' },
    { name: 'Pending', value: pendingCount, color: '#f59e0b' },
  ].filter((d) => d.value > 0)

  const barData = jobs
    .map((job) => ({
      name: job.title.length > 15 ? job.title.substring(0, 15) + '...' : job.title,
      Applicants: getAppCount(job._id),
    }))
    .sort((a, b) => b.Applicants - a.Applicants)
    .slice(0, 5)

  const globalStyles = (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
      * { box-sizing: border-box; }
      
     :root {
        --bg-color: ${darkMode ? '#111827' : '#b1bdce'}; 
        --card-bg: ${darkMode ? '#1f2937' : '#fffcfc'};
        --text-main: ${darkMode ? '#f0f3f7' : '#333333'};
        --text-secondary: ${darkMode ? '#9ca3af' : '#666666'};
        --border-color: ${darkMode ? '#374151' : '#f0f0f0'};
        --input-bg: ${darkMode ? '#374151' : '#f8f2f2'};
        --input-border: ${darkMode ? '#4b5563' : '#eef2f7'};
        --shadow: ${darkMode ? '0 10px 30px rgba(1, 1, 5, 0.8)' : '0 12px 100px rgba(0, 0, 0, 0.12)'};
      }
      

      body { margin: 0; padding: 0; width: 100vw; min-height: 100vh; background-color: var(--bg-color); font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; transition: background-color 0.3s, color 0.3s; color: var(--text-main); }
      #root { width: 100%; }
      .app-container { max-width: 1200px; margin: 0 auto; padding: 20px; }
      
      .login-wrapper { display: flex; justify-content: center; align-items: center; height: 100vh; width: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
      .login-card { background: white; color: #333 !important; padding: 50px; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); width: 100%; max-width: 400px; text-align: center; }
      
      .header-card { background: var(--card-bg); padding: 15px 30px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; box-shadow: var(--shadow); border-bottom: 3px solid #667eea; }
      .nav-bar { background: var(--card-bg); padding: 10px 20px; border-radius: 12px; display: flex; gap: 15px; margin-bottom: 30px; box-shadow: var(--shadow); align-items: center; }
      
      .grid-container { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 25px; }
      .job-card { background: var(--card-bg); color: var(--text-main); padding: 25px; border-radius: 16px; box-shadow: var(--shadow); border: 1px solid var(--border-color); transition: transform 0.2s ease, box-shadow 0.2s ease; display: flex; flexDirection: column; justify-content: space-between; min-height: 260px; position: relative; }
      .job-card:hover { transform: translateY(-5px); box-shadow: 0 10px 25px rgba(0,0,0,0.2); }
      
      input, select, textarea { padding: 14px; width: 100%; margin-bottom: 15px; border: 2px solid var(--input-border); border-radius: 8px; font-size: 14px; background: var(--input-bg) !important; color: var(--text-main) !important; transition: border-color 0.2s; }
      input:focus, select:focus { outline: none; border-color: #667eea; }
      
      .btn { padding: 12px 24px; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 14px; transition: all 0.2s; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
      .btn:active { transform: scale(0.98); }
      
      .btn-apply-now { 
          background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%); 
          color: white; 
          padding: 10px 24px; 
          border: none; 
          border-radius: 50px; 
          font-weight: 600; 
          font-size: 12px; 
          text-transform: uppercase; 
          letter-spacing: 0.5px; 
          cursor: pointer; 
          box-shadow: 0 4px 10px rgba(96, 165, 250, 0.4); 
          transition: transform 0.2s, box-shadow 0.2s; 
          display: inline-flex; 
          align-items: center; 
          justify-content: center; 
          gap: 6px; 
          min-width: 170px; 
      }
      .btn-apply-now:hover { transform: translateY(-2px); box-shadow: 0 6px 15px rgba(59, 130, 246, 0.5); background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); }
      .btn-apply-now.disabled { background: #e2e8f0; color: #94a3b8; cursor: default; box-shadow: none; min-width: 170px; }
      
      .btn-blue { background: #667eea; color: white; } .btn-blue:hover { background: #5a6fd6; }
      .btn-green { background: #10b981; color: white; } .btn-green:hover { background: #059669; }
      .btn-red { background: #ef4444; color: white; } .btn-red:hover { background: #dc2626; }
      
      .btn-nav { background: transparent; color: var(--text-secondary); padding: 10px 18px; border-radius: 8px; font-weight: 500; border: none; }
      .btn-nav:hover { background: var(--input-bg); color: #667eea; }
      .btn-nav.active { background: #eef2ff; color: #667eea; font-weight: 700; }
      
      .tag { background: #eef2ff; color: #667eea; padding: 6px 14px; border-radius: 50px; font-size: 12px; margin-right: 6px; font-weight: 600; display: inline-block; margin-bottom: 8px; border: 1px solid #e0e7ff; }
      
      .status-pill { padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
      .status-applied { background: #fff7ed; color: #ea580c; border: 1px solid #ffedd5; }
      .status-hired { background: #ecfdf5; color: #059669; border: 1px solid #d1fae5; }
      .status-rejected { background: #fef2f2; color: #dc2626; border: 1px solid #fee2e2; }
      
      .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); display: flex; justify-content: center; align-items: center; z-index: 1000; animation: fadeIn 0.2s; }
      .modal-content { background: var(--card-bg); color: var(--text-main); padding: 40px; border-radius: 16px; max-width: 550px; width: 90%; position: relative; box-shadow: 0 20px 50px rgba(0,0,0,0.3); animation: slideUp 0.3s; max-height: 90vh; overflow-y: auto; border: 1px solid var(--border-color); }
      @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      
      .bell-container { position: relative; cursor: pointer; margin-left: auto; padding: 8px; border-radius: 50%; transition: background 0.2s; }
      .badge { background: #ef4444; color: white; border-radius: 50%; padding: 4px 6px; font-size: 10px; position: absolute; top: 0; right: 0; border: 2px solid white; font-weight: bold; min-width: 18px; text-align: center; }
      
      table { width: 100%; border-collapse: separate; border-spacing: 0 10px; }
      th { color: var(--text-secondary); font-size: 12px; text-transform: uppercase; letter-spacing: 1px; padding: 0 15px; text-align: left; font-weight: 600; }
      td { background: var(--card-bg); color: var(--text-main); padding: 20px 15px; font-size: 14px; border-top: 1px solid var(--border-color); border-bottom: 1px solid var(--border-color); }
      td:first-child { border-top-left-radius: 10px; border-bottom-left-radius: 10px; border-left: 1px solid var(--border-color); }
      td:last-child { border-top-right-radius: 10px; border-bottom-right-radius: 10px; border-right: 1px solid var(--border-color); }
      tr:hover td { background: var(--input-bg); }
      
      .stat-card { background: var(--card-bg); padding: 20px; border-radius: 12px; flex: 1; box-shadow: var(--shadow); border: 1px solid var(--border-color); display: flex; flex-direction: column; }
      .stat-num { font-size: 28px; font-weight: 800; color: var(--text-main); margin-bottom: 5px; }
      .stat-label { color: var(--text-secondary); font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
      
      .meta-badge { background: var(--input-bg); color: var(--text-secondary); padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; border: 1px solid var(--border-color); }
      
      .job-title-link:hover { color: #667eea !important; text-decoration: underline; cursor: pointer; }
      
      .filter-btn { padding: 8px 16px; border: 1px solid var(--border-color); background: var(--card-bg); color: var(--text-secondary); font-size: 13px; font-weight: 500; cursor: pointer; border-radius: 20px; transition: all 0.2s; }
      .filter-btn:hover { background: var(--input-bg); border-color: #d1d5db; }
      .filter-btn.active { background: #667eea; color: white; border-color: #667eea; }
      
      .review-card { background: var(--input-bg); padding: 15px; border-radius: 8px; margin-bottom: 10px; border: 1px solid var(--border-color); }
      .review-header { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-secondary); margin-bottom: 5px; }
      .review-text { font-size: 14px; color: var(--text-main); line-height: 1.4; }
      
      .filter-select { padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); font-size: 13px; font-weight: 500; color: var(--text-secondary); cursor: pointer; width: 100%; background: var(--card-bg); }
      .filter-select:focus { border-color: #667eea; outline: none; }
      
      .pagination { display: flex; justify-content: center; gap: 10px; margin-top: 30px; }
      .page-btn { padding: 10px 15px; border: 1px solid var(--border-color); background: var(--card-bg); border-radius: 8px; cursor: pointer; font-weight: 600; color: var(--text-secondary); transition: all 0.2s; }
      .page-btn:hover:not(:disabled) { border-color: #667eea; color: #667eea; }
      .page-btn:disabled { background: var(--input-bg); color: #aaa; cursor: not-allowed; }
      
      .bookmark-btn { position: absolute; top: 20px; right: 20px; background: none; border: none; cursor: pointer; z-index: 2; transition: transform 0.2s; }
      .bookmark-btn:hover { transform: scale(1.1); }

      /* --- CHAT STYLES --- */
      .chat-bubble { padding: 10px 15px; border-radius: 15px; margin-bottom: 10px; max-width: 80%; font-size: 14px; line-height: 1.4; }
      .chat-you { background: #667eea; color: white; align-self: flex-end; border-bottom-right-radius: 2px; margin-left: auto; }
      .chat-other { background: var(--input-bg); color: var(--text-main); align-self: flex-start; border-bottom-left-radius: 2px; border: 1px solid var(--border-color); }
    `}</style>
  )

  if (!user)
    return (
      <>
        {globalStyles}
        <div className="login-wrapper">
          <div className="login-card">
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>🚀</div>
            <h1 className="login-title">JobPortal</h1>
            <p className="login-subtitle">Find your dream career or hire top talent.</p>
            <input placeholder="Username" onChange={(e) => setUsername(e.target.value)} />
            <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
            {!isLoginMode && (
              <select onChange={(e) => setRole(e.target.value)}>
                <option value="student">Student / Job Seeker</option>
                <option value="admin">Employer / Admin</option>
              </select>
            )}
            <button className="btn btn-blue" style={{ width: '100%', marginTop: '10px' }} onClick={isLoginMode ? handleLogin : handleRegister}>
              {isLoginMode ? 'Login' : 'Create Account'}
            </button>
            <div style={{ marginTop: '25px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
              <p style={{ color: '#667eea', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }} onClick={() => setIsLoginMode(!isLoginMode)}>
                {isLoginMode ? 'New here? Create an account' : 'Already have an account? Login'}
              </p>
            </div>
          </div>
        </div>
      </>
    )

  return (
    <>
      {globalStyles}
      <div className="app-container">
        
        {/* --- LIVE DATABASE CHAT MODAL --- */}
        {chatModal && (
          <div className="modal-overlay" onClick={() => setChatModal(null)}>
            <div className="modal-content" style={{ height: '500px', display: 'flex', flexDirection: 'column', maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>💬 {user.role === 'admin' ? chatModal.studentName : chatModal.company}</h3>
                <button style={{ background: 'none', border: 0, cursor: 'pointer', fontSize: '16px', color: 'var(--text-main)' }} onClick={() => setChatModal(null)}>✕</button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '15px 5px', display: 'flex', flexDirection: 'column' }}>
                
                {(() => {
                  const activeApp = applications.find(a => a._id === chatModal._id);
                  const displayMessages = activeApp?.messages?.length > 0 
                    ? activeApp.messages 
                    : [{ sender: 'System', text: 'Chat connected...', time: '' }];

                  return displayMessages.map((msg, i) => (
                    <div key={i} className={`chat-bubble ${msg.sender === (user.role === 'admin' ? 'Recruiter' : 'You') || msg.sender === user.username ? 'chat-you' : 'chat-other'}`}>
                      <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px', opacity: 0.8 }}>{msg.sender}</strong>
                      {msg.text}
                      <div style={{ fontSize: '10px', opacity: 0.6, marginTop: '4px', textAlign: 'right' }}>{msg.time}</div>
                    </div>
                  ));
                })()}

                <div ref={chatEndRef}></div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <input placeholder="Type a message..." value={chatMessage} onChange={(e) => setChatMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} style={{ marginBottom: 0 }} />
                <button className="btn btn-blue" onClick={sendMessage}>Send</button>
              </div>
            </div>
          </div>
        )}

        {/* INTERVIEW MODAL */}
        {interviewModal && (
          <div className="modal-overlay" onClick={() => setInterviewModal(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
              <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>📅 Schedule Interview</h3>
                <button style={{ border: 'none', background: 'none', fontSize: '18px', cursor: 'pointer', color: 'var(--text-main)' }} onClick={() => setInterviewModal(null)}>
                  ✕
                </button>
              </div>

              <div style={{ background: 'var(--input-bg)', padding: '12px', borderRadius: '10px', marginBottom: '15px' }}>
                <div style={{ fontWeight: 700 }}>{interviewModal.app.studentName}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  for {interviewModal.app.jobTitle} • {interviewModal.app.company}
                </div>
              </div>

              <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Date & Time</label>
              <input type="datetime-local" value={interviewModal.dateTime} onChange={(e) => setInterviewModal((prev) => ({ ...prev, dateTime: e.target.value }))} />

              <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Mode</label>
              <select value={interviewModal.mode} onChange={(e) => setInterviewModal((prev) => ({ ...prev, mode: e.target.value }))}>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
                <option value="Phone">Phone</option>
              </select>

              {interviewModal.mode === 'Online' && (
                <>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Meeting Link</label>
                  <input placeholder="Google Meet / Zoom link" value={interviewModal.meetingLink} onChange={(e) => setInterviewModal((prev) => ({ ...prev, meetingLink: e.target.value }))} />
                </>
              )}

              {interviewModal.mode === 'Offline' && (
                <>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Venue</label>
                  <input placeholder="Office address / location" value={interviewModal.venue} onChange={(e) => setInterviewModal((prev) => ({ ...prev, venue: e.target.value }))} />
                </>
              )}

              <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Interviewer</label>
              <input placeholder="Interviewer name" value={interviewModal.interviewer} onChange={(e) => setInterviewModal((prev) => ({ ...prev, interviewer: e.target.value }))} />

              <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Notes</label>
              <textarea
                placeholder="Instructions for candidate (documents, rounds, etc.)"
                style={{ height: '120px', resize: 'none' }}
                value={interviewModal.notes}
                onChange={(e) => setInterviewModal((prev) => ({ ...prev, notes: e.target.value }))}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button className="btn" style={{ background: 'transparent', color: 'var(--text-secondary)' }} onClick={() => setInterviewModal(null)}>
                  Cancel
                </button>
                <button className="btn btn-blue" onClick={saveInterview} disabled={isSavingInterview}>
                  {isSavingInterview ? 'Saving...' : 'Save Interview'}
                </button>
              </div>
            </div>
          </div>
        )}

        {matchData && (
          <div className="modal-overlay" onClick={() => setMatchData(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '350px', textAlign: 'center' }}>
              <div style={{ fontSize: '50px', marginBottom: '10px' }}></div>
              <h2 style={{ fontSize: '20px', marginBottom: '5px' }}>AI Analysis Complete</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '20px' }}>
                Match for <strong>{matchData.company}</strong>
              </p>

              <div
                style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '50%',
                  border: '6px solid var(--input-bg)',
                  borderTop: `6px solid ${matchData.score > 70 ? '#10b981' : '#f59e0b'}`,
                  margin: '0 auto 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px',
                  fontWeight: 'bold',
                  color: matchData.score > 70 ? '#10b981' : '#f59e0b',
                }}
              >
                {matchData.score}%
              </div>

              <div style={{ textAlign: 'left', background: 'var(--input-bg)', padding: '15px', borderRadius: '8px', fontSize: '12px', marginBottom: '20px' }}>
                <div style={{ marginBottom: '8px', color: '#10b981' }}>
                  <strong>✅ Matched Skills: </strong>
                  {matchData.breakdown?.matched?.length > 0 ? matchData.breakdown.matched.join(', ') : 'None'}
                </div>
                <div style={{ marginBottom: '8px', color: '#ef4444' }}>
                  <strong>❌ Missing Skills: </strong>
                  {matchData.breakdown?.missing?.length > 0 ? matchData.breakdown.missing.join(', ') : 'None'}
                </div>
                <div style={{ color: '#3b82f6' }}>
                  <strong>📄 Resume Bonus: </strong>
                  {matchData.breakdown?.hasResume ? '+10%' : '0%'}
                </div>
              </div>

              <button className="btn btn-blue" style={{ width: '100%' }} onClick={() => setMatchData(null)}>
                Got it!
              </button>
            </div>
          </div>
        )}

        {emailModal && (
          <div className="modal-overlay" onClick={() => setEmailModal(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
              <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>📧 Compose Email</h3>
                <button style={{ border: 'none', background: 'none', fontSize: '18px', cursor: 'pointer', color: 'var(--text-main)' }} onClick={() => setEmailModal(null)}>
                  ✕
                </button>
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>To</label>
                <input value={emailModal.studentEmail} readOnly style={{ background: 'var(--input-bg)', cursor: 'not-allowed' }} />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Subject</label>
                <input defaultValue={emailModal.emailSubject} />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Message</label>
                <textarea defaultValue={emailModal.emailBody} style={{ height: '150px', resize: 'none' }} />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button className="btn" style={{ background: 'transparent', color: 'var(--text-secondary)' }} onClick={() => setEmailModal(null)}>
                  Cancel
                </button>
                <button className="btn btn-blue" onClick={handleSendEmail} disabled={isSending}>
                  {isSending ? 'Sending...' : 'Send Email'}
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedJob && (
          <div className="modal-overlay" onClick={() => setSelectedJob(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '24px' }}>{selectedJob.title}</h2>
                  <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '14px' }}>
                    at <strong>{selectedJob.company}</strong>
                  </p>
                  <div style={{ marginTop: '5px', fontSize: '13px', color: '#f59e0b', fontWeight: 'bold' }}>
                    ⭐ {getAvgRating(selectedJob.reviews)} ({selectedJob.reviews ? selectedJob.reviews.length : 0} Reviews)
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="status-pill status-hired">{selectedJob.salary}</span>
                  <div style={{ marginTop: '5px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Vacancies: <strong>{selectedJob.vacancies}</strong>
                  </div>
                </div>
              </div>
              <hr style={{ border: '0', borderTop: '1px solid var(--border-color)', margin: '20px 0' }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px', background: 'var(--input-bg)', padding: '15px', borderRadius: '8px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Employment Type</label>
                  <div style={{ fontWeight: '600' }}>🕒 {selectedJob.jobType}</div>
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Experience Required</label>
                  <div style={{ fontWeight: '600' }}>🎓 {selectedJob.experience}</div>
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Location</label>
                  <div style={{ fontWeight: '600' }}>📍 {selectedJob.location}</div>
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Salary</label>
                  <div style={{ fontWeight: '600' }}>💰 {selectedJob.salary}</div>
                </div>
              </div>
              <div style={{ marginBottom: '25px' }}>
                <label>Job Description</label>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '14px', marginTop: '5px' }}>{selectedJob.description}</p>
              </div>
              <label>Required Skills</label>
              <div style={{ marginBottom: '25px' }}>{selectedJob.skillsRequired.map((s, i) => <span key={i} className="tag">{s}</span>)}</div>

              <div style={{ marginBottom: '25px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '15px' }}>Company Reviews</h3>
                <div style={{ maxHeight: '150px', overflowY: 'auto', marginBottom: '15px' }}>
                  {selectedJob.reviews && selectedJob.reviews.length > 0 ? (
                    selectedJob.reviews.map((r, i) => (
                      <div key={i} className="review-card">
                        <div className="review-header">
                          <span>{r.user}</span>
                          <span>{'⭐'.repeat(r.rating)}</span>
                        </div>
                        <div className="review-text">{r.comment}</div>
                      </div>
                    ))
                  ) : (
                    <div style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>No reviews yet.</div>
                  )}
                </div>

                {user.role === 'student' && (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <select value={reviewRating} onChange={(e) => setReviewRating(e.target.value)} style={{ width: '80px' }}>
                      <option value="5">5 ⭐</option>
                      <option value="4">4 ⭐</option>
                      <option value="3">3 ⭐</option>
                      <option value="2">2 ⭐</option>
                      <option value="1">1 ⭐</option>
                    </select>
                    <input placeholder="Write a review..." value={reviewText} onChange={(e) => setReviewText(e.target.value)} style={{ marginBottom: 0 }} />
                    <button className="btn btn-blue" onClick={handleSubmitReview} style={{ padding: '10px 15px' }}>
                      Post
                    </button>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                {user.role === 'student' &&
                  (hasApplied(selectedJob._id) ? (
                    <button className="btn btn-apply-now disabled" disabled>
                      ✅ Already Applied
                    </button>
                  ) : (
                    <button className="btn btn-apply-now" onClick={() => handleApply(selectedJob)}>
                      APPLY NOW
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '50%', padding: '2px' }}>
                        <path d="M5 12h14M12 5l7 7-7 7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  ))}
                <button className="btn btn-red" style={{ flex: 1, borderRadius: '50px' }} onClick={() => setSelectedJob(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="header-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: '#eef2ff', padding: '8px', borderRadius: '8px', fontSize: '20px' }}>🚀</div>
            <h2 style={{ margin: 0, fontSize: '22px' }}>JobPortal</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: '700', fontSize: '14px' }}>{user.username}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{user.role === 'admin' ? 'Employer' : 'Student'}</div>
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              style={{
                background: 'transparent',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                width: '35px',
                height: '35px',
                cursor: 'pointer',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            <button className="btn btn-red" style={{ padding: '8px 16px', fontSize: '12px' }} onClick={() => setUser(null)}>
              Logout
            </button>
          </div>
        </div>

        <div className="nav-bar">
          <button
            className={`btn-nav ${view === 'list' ? 'active' : ''}`}
            onClick={() => {
              setView('list')
              setLocationFilter('All')
              setTypeFilter('All')
              setExpFilter('All')
            }}
          >
            🔍 Find Jobs
          </button>
          {user.role === 'student' && (
            <>
              <button
                className={`btn-nav ${view === 'recommended' ? 'active' : ''}`}
                onClick={() => {
                  setView('recommended')
                  fetchRecommendations()
                }}
              >
                ⚡ Recommended
              </button>
              <button
                className={`btn-nav ${view === 'saved' ? 'active' : ''}`}
                onClick={() => {
                  setView('saved')
                  setCurrentPage(1)
                }}
              >
                🔖Saved Jobs ({savedJobs.length})
              </button>
              <button className={`btn-nav ${view === 'profile' ? 'active' : ''}`} onClick={() => setView('profile')}>
                👤 My Profile
              </button>
              <button className={`btn-nav ${view === 'applications' ? 'active' : ''}`} onClick={() => setView('applications')}>
                📄 Applications
              </button>
            </>
          )}
          {user.role === 'admin' && (
            <button className={`btn-nav ${view === 'post' ? 'active' : ''}`} onClick={() => setView('post')}>
              ➕ Post Job
            </button>
          )}
          {user.role === 'admin' && (
            <button
              className={`btn-nav ${view === 'applications' ? 'active' : ''}`}
              onClick={() => {
                fetchJobs()
                fetchApplications()
                fetchInterviews()
                setView('applications')
              }}
            >
              📂 All Applications
            </button>
          )}

          {user.role === 'student' && (
            <div className="bell-container" onClick={handleBellClick}>
              <span style={{ fontSize: '22px', filter: 'grayscale(1)' }}>🔔</span>
              {showBadge && <span className="badge">{badgeCount > 0 ? badgeCount : '!'}</span>}
            </div>
          )}
        </div>

        {(view === 'list' || view === 'saved' || view === 'recommended') && (
          <>
            {view === 'list' && (
              <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '12px', boxShadow: 'var(--shadow)', marginBottom: '30px', border: '1px solid var(--border-color)' }}>
                <div style={{ marginBottom: '15px' }}>
                  <input style={{ width: '100%', margin: 0, padding: '12px', fontSize: '15px', borderRadius: '8px', border: '1px solid var(--border-color)' }} placeholder="Search by Job or Company..." onChange={(e) => setInputValue(e.target.value)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <select className="filter-select" onChange={(e) => setLocationFilter(e.target.value)}>
                    <option value="All">📍 All Locations</option>
                    {uniqueLocations.map((l) => l !== 'All' && <option key={l} value={l}>{l}</option>)}
                  </select>
                  <select className="filter-select" onChange={(e) => setTypeFilter(e.target.value)}>
                    <option value="All">🕒 All Job Types</option>
                    {uniqueTypes.map((t) => t !== 'All' && <option key={t} value={t}>{t}</option>)}
                  </select>
                  <select className="filter-select" onChange={(e) => setExpFilter(e.target.value)}>
                    <option value="All">🎓 All Experience</option>
                    {uniqueExps.map((ex) => ex !== 'All' && <option key={ex} value={ex}>{ex}</option>)}
                  </select>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <button
                      className="btn btn-blue"
                      style={{ padding: '10px 25px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}
                      onClick={() => {
                        setCurrentPage(1)
                        setSearchTerm(inputValue)
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                      Search
                    </button>
                    <button
                      className="btn"
                      style={{ background: 'var(--input-bg)', color: 'var(--text-secondary)', padding: '10px 25px', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}
                      onClick={() => {
                        setLocationFilter('All')
                        setTypeFilter('All')
                        setExpFilter('All')
                        setInputValue('')
                        setSearchTerm('')
                        setCurrentPage(1)
                        fetchJobs()
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                        <path d="M3 3v5h5"></path>
                        <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path>
                        <path d="M16 21h5v-5"></path>
                      </svg>
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            )}

            {view === 'saved' && <h2 style={{ marginBottom: '20px' }}>My Saved Jobs 🔖</h2>}
            {view === 'recommended' && <h2 style={{ marginBottom: '20px' }}>Top Picks for You ⚡</h2>}

            <div className="grid-container">
              {currentJobs.length > 0 ? (
                currentJobs.map((job) => (
                  <div key={job._id} className="job-card">
                    {user.role === 'student' && (
                      <button className="bookmark-btn" onClick={(e) => toggleSave(job._id, e)}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill={savedJobs.includes(job._id) ? '#667eea' : 'none'} stroke={savedJobs.includes(job._id) ? '#667eea' : '#ccc'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                        </svg>
                      </button>
                    )}

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px', paddingRight: '30px' }}>
                        <h3 className="job-title-link" style={{ margin: 0, fontSize: '18px', transition: 'color 0.2s' }} onClick={() => setSelectedJob(job)}>
                          {job.title}
                        </h3>
                        {view === 'recommended' && (
                          <span style={{ background: job.aiScore > 70 ? '#ecfdf5' : '#fffbeb', color: job.aiScore > 70 ? '#059669' : '#b45309', fontSize: '12px', fontWeight: '700', padding: '4px 8px', borderRadius: '4px' }}>
                            {job.aiScore}% Match
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '11px', background: 'var(--input-bg)', padding: '4px 8px', borderRadius: '6px', color: 'var(--text-secondary)', fontWeight: '600', width: 'fit-content', marginBottom: '10px' }}>
                        👥 {getAppCount(job._id)} Applicants
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: '0 0 10px 0' }}>
                        at <span style={{ fontWeight: '600' }}>{job.company}</span> • {job.location}
                      </p>

                      <div style={{ display: 'flex', gap: '8px', marginBottom: '15px', flexWrap: 'wrap' }}>
                        <span className="meta-badge">🕒 {job.jobType || job.type}</span>
                        <span className="meta-badge">🎓 {job.experience || job.experienceLevel}</span>
                        <span className="meta-badge">💰 {job.salary}</span>
                      </div>

                      <div style={{ marginBottom: '20px' }}>{job.skillsRequired && job.skillsRequired.slice(0, 3).map((s, i) => <span key={i} className="tag">{s}</span>)}</div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: 'auto', width: '100%' }}>
                      {user.role === 'student' ? (
                        hasApplied(job._id) ? (
                          <button className="btn btn-apply-now disabled" disabled>
                            ✅ Applied
                          </button>
                        ) : (
                          <button className="btn btn-apply-now" onClick={() => handleApply(job)}>
                            APPLY NOW
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '50%', padding: '2px' }}>
                              <path d="M5 12h14M12 5l7 7-7 7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </button>
                        )
                      ) : (
                        <button className="btn btn-red" style={{ borderRadius: '50px', padding: '10px 25px' }} onClick={() => fetch(`http://localhost:5000/jobs/${job._id}`, { method: 'DELETE' }).then(fetchJobs)}>
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '50px', color: 'var(--text-secondary)' }}>
                  <h3>{view === 'saved' ? 'No saved jobs yet 📪' : 'No jobs found 🔍'}</h3>
                  <p>{view === 'saved' ? 'Go to Find Jobs and click the bookmark icon!' : 'Try adjusting your filters.'}</p>
                </div>
              )}
            </div>

            {filteredJobs.length > itemsPerPage && (
              <div className="pagination">
                <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage((prev) => prev - 1)}>
                  ← Previous
                </button>
                <span style={{ alignSelf: 'center', fontWeight: '600', color: 'var(--text-secondary)' }}>
                  Page {currentPage} of {totalPages}
                </span>
                <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage((prev) => prev + 1)}>
                  Next →
                </button>
              </div>
            )}
          </>
        )}

        {view === 'profile' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px' }}>
            <div className="job-card" style={{ display: 'block' }}>
              <h2 style={{ fontSize: '20px', marginBottom: '25px' }}>✏️ Edit Profile</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <label>Email Address</label>
                  <input value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
                <div>
                  <label>Mobile Number</label>
                  <input value={formData.mobile} onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} />
                </div>
              </div>
              <label>Current Location</label>
              <input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
              <label>Full Address</label>
              <input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
              <label>Skills</label>
              <input value={formData.skills} onChange={(e) => setFormData({ ...formData, skills: e.target.value })} />
              <button className="btn btn-blue" style={{ marginTop: '10px' }} onClick={handleSaveProfile}>
                💾 Save Changes
              </button>
            </div>
            <div className="job-card" style={{ display: 'block', height: 'fit-content' }}>
              <h2 style={{ fontSize: '20px', marginBottom: '10px' }}>📄 Resume</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '20px' }}>Upload your PDF resume to auto-fill your skills using AI.</p>
              <div style={{ background: 'var(--input-bg)', padding: '25px', border: '2px dashed var(--border-color)', borderRadius: '12px', margin: '20px 0', textAlign: 'center' }}>
                <div style={{ fontSize: '30px', marginBottom: '10px' }}>📂</div>
                <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} style={{ width: 'auto', border: 'none', background: 'transparent', padding: 0, fontSize: '12px' }} />
                <button className="btn btn-green" style={{ width: '100%', marginTop: '15px' }} onClick={handleUpload}>
                  ⬆️ Upload & Analyze
                </button>
              </div>
              {user.skills && (
                <div style={{ marginTop: '20px' }}>
                  <label>Detected Skills:</label>
                  <div>{user.skills.map((s, i) => <span key={i} className="tag">{s.toUpperCase()}</span>)}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'post' && (
          <div className="job-card" style={{ maxWidth: '700px', margin: '0 auto', display: 'block' }}>
            <h2 style={{ marginBottom: '25px' }}>📢 Post a New Job</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <label>Job Title</label>
                <input placeholder="e.g. Software Engineer" onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} />
              </div>
              <div>
                <label>Company Name</label>
                <input placeholder="e.g. Google" onChange={(e) => setNewJob({ ...newJob, company: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '15px' }}>
              <div>
                <label>Employment Type</label>
                <select onChange={(e) => setNewJob({ ...newJob, jobType: e.target.value })}>
                  <option value="Full Time">Full Time</option>
                  <option value="Part Time">Part Time</option>
                  <option value="Internship">Internship</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>
              <div>
                <label>Experience Required</label>
                <select onChange={(e) => setNewJob({ ...newJob, experience: e.target.value })}>
                  <option value="Fresher">Fresher</option>
                  <option value="1-3 Years">1-3 Years</option>
                  <option value="3-5 Years">3-5 Years</option>
                  <option value="5+ Years">5+ Years</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <label>Location</label>
                <input placeholder="e.g. Remote" onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} />
              </div>
              <div>
                <label>Salary Range</label>
                <input placeholder="e.g. $80k - $120k" onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })} />
              </div>
            </div>
            <label>Number of Vacancies</label>
            <input type="number" placeholder="1" onChange={(e) => setNewJob({ ...newJob, vacancies: e.target.value })} />
            <label>Required Skills (Comma separated)</label>
            <input placeholder="React, Node, MongoDB..." onChange={(e) => setNewJob({ ...newJob, skillsRequired: e.target.value })} />
            <button
              className="btn btn-blue"
              style={{ width: '100%', marginTop: '10px' }}
              onClick={() => {
                fetch('http://localhost:5000/jobs', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ...newJob, skillsRequired: newJob.skillsRequired.split(',') }),
                }).then(() => {
                  alert('Job Posted!')
                  setView('list')
                  fetchJobs()
                })
              }}
            >
              🚀 Publish Job
            </button>
          </div>
        )}

        {view === 'applications' && (
          <div className="job-card" style={{ display: 'block', padding: '0' }}>
            <div style={{ padding: '25px 25px 15px 25px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>{user.role === 'admin' ? 'Recruitment Dashboard' : 'Application History'}</h2>
              {user.role === 'admin' && (
                <button className="btn" style={{ padding: '8px 15px', fontSize: '12px', background: '#28a745', color: 'white' }} onClick={exportToCSV}>
                  📥 Export to Excel
                </button>
              )}
            </div>

            <div style={{ padding: '20px 25px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className={`filter-btn ${filterStatus === 'All' ? 'active' : ''}`} onClick={() => setFilterStatus('All')}>
                All Applications
              </button>
              <button className={`filter-btn ${filterStatus === 'Pending' ? 'active' : ''}`} onClick={() => setFilterStatus('Pending')}>
                ⏳ Pending
              </button>
              <button className={`filter-btn ${filterStatus === 'Hired' ? 'active' : ''}`} onClick={() => setFilterStatus('Hired')}>
                ✅ Hired
              </button>
              <button className={`filter-btn ${filterStatus === 'Rejected' ? 'active' : ''}`} onClick={() => setFilterStatus('Rejected')}>
                ❌ Rejected
              </button>
            </div>

            <div style={{ display: 'flex', gap: '15px', padding: '25px 25px 0 25px' }}>
              <div className="stat-card" style={{ borderLeft: '4px solid #007bff' }}>
                <div className="stat-num">{totalApps}</div>
                <div className="stat-label">Total Applications</div>
              </div>
              <div className="stat-card" style={{ borderLeft: '4px solid #10b981' }}>
                <div className="stat-num">{hiredCount}</div>
                <div className="stat-label">Hired</div>
              </div>
              <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                <div className="stat-num">{pendingCount}</div>
                <div className="stat-label">Pending Review</div>
              </div>
              <div className="stat-card" style={{ borderLeft: '4px solid #ef4444' }}>
                <div className="stat-num">{rejectedCount}</div>
                <div className="stat-label">Rejected</div>
              </div>
            </div>

            {user.role === 'admin' && totalApps > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', padding: '25px', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ flex: 1, minWidth: '300px', height: '300px', background: 'var(--card-bg)', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '15px' }}>
                  <h4 style={{ textAlign: 'center', marginBottom: '10px', color: 'var(--text-secondary)' }}>Application Status Overview</h4>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value">
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }} />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ flex: 1, minWidth: '300px', height: '300px', background: 'var(--card-bg)', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '15px' }}>
                  <h4 style={{ textAlign: 'center', marginBottom: '10px', color: 'var(--text-secondary)' }}>Top 5 Most Popular Jobs</h4>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#ccc'} />
                      <XAxis dataKey="name" fontSize={12} stroke={darkMode ? '#9ca3af' : '#666'} />
                      <YAxis fontSize={12} stroke={darkMode ? '#9ca3af' : '#666'} />
                      <Tooltip contentStyle={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }} />
                      <Bar dataKey="Applicants" fill="#667eea" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div style={{ padding: '25px' }}>
              <table>
                <thead>
                  <tr>
                    <th>Candidate / Job</th>
                    <th>Role</th>
                    <th>Match Score</th>
                    <th>Interview</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {finalFilteredApps.length > 0 ? (
                    finalFilteredApps.map((app, i) => (
                      <tr key={i}>
                        <td>
                          <div style={{ fontWeight: '700', fontSize: '15px' }}>{app.studentName}</div>
                          <div style={{ color: '#007bff', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }} onClick={() => openJobDetails(app.jobId)}>
                            for {app.jobTitle}
                          </div>
                        </td>
                        <td>
                          <div style={{ color: 'var(--text-secondary)' }}>{app.jobTitle}</div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '40px', background: 'var(--input-bg)', height: '6px', borderRadius: '10px', overflow: 'hidden' }}>
                              <div style={{ width: `${app.aiScore}%`, background: app.aiScore > 70 ? '#10b981' : '#f59e0b', height: '100%' }}></div>
                            </div>
                            <span style={{ fontWeight: 'bold', color: app.aiScore > 70 ? '#10b981' : '#f59e0b' }}>{app.aiScore}%</span>
                          </div>
                          {user.role === 'admin' && app.resume && (
                            <a href={app.resume} target="_blank" rel="noreferrer" style={{ fontSize: '11px', color: '#007bff', textDecoration: 'none', fontWeight: '600', display: 'block', marginTop: '4px' }}>
                              📄 View Resume
                            </a>
                          )}
                        </td>

                        {/* ✅ INTERVIEW COLUMN */}
                        <td>
                          {(() => {
                            const interview = getInterviewForApp(app._id)

                            if (user.role === 'admin') {
                              return (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  {interview ? (
                                    <>
                                      <div style={{ fontSize: '12px', fontWeight: 700 }}>{new Date(interview.dateTime).toLocaleString()}</div>
                                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                        {interview.mode}
                                        {interview.mode === 'Online' && interview.meetingLink ? (
                                          <>
                                            {' '}
                                            •{' '}
                                            <a href={interview.meetingLink} target="_blank" rel="noreferrer" style={{ color: '#007bff', textDecoration: 'none', fontWeight: 700 }}>
                                              Join Link
                                            </a>
                                          </>
                                        ) : null}
                                        {interview.mode === 'Offline' && interview.venue ? <> • {interview.venue}</> : null}
                                      </div>
                                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                        Candidate: <strong>{interview.candidateResponse || 'Pending'}</strong>
                                      </div>
                                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                        <button className="btn btn-blue" style={{ padding: '6px 10px', fontSize: '11px' }} onClick={() => openInterviewModal(app)}>
                                          ✏️ Edit
                                        </button>
                                        <button className="btn btn-red" style={{ padding: '6px 10px', fontSize: '11px' }} onClick={() => cancelInterview(interview._id)}>
                                          ❌ Cancel
                                        </button>
                                      </div>
                                    </>
                                  ) : (
                                    <button className="btn btn-green" style={{ padding: '6px 10px', fontSize: '11px' }} onClick={() => openInterviewModal(app)}>
                                      📅 Schedule
                                    </button>
                                  )}
                                </div>
                              )
                            }

                            if (!interview) return <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Not scheduled</div>

                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ fontSize: '12px', fontWeight: 700 }}>{new Date(interview.dateTime).toLocaleString()}</div>
                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                  {interview.mode}
                                  {interview.mode === 'Online' && interview.meetingLink ? (
                                    <>
                                      {' '}
                                      •{' '}
                                      <a href={interview.meetingLink} target="_blank" rel="noreferrer" style={{ color: '#007bff', textDecoration: 'none', fontWeight: 700 }}>
                                        Join Link
                                      </a>
                                    </>
                                  ) : null}
                                  {interview.mode === 'Offline' && interview.venue ? <> • {interview.venue}</> : null}
                                </div>
                                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                  Response: <strong>{interview.candidateResponse || 'Pending'}</strong>
                                </div>

                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                  <button
                                    className="btn btn-green"
                                    style={{ padding: '6px 10px', fontSize: '11px' }}
                                    onClick={() => updateCandidateResponse(interview._id, 'Confirmed')}
                                    disabled={interview.candidateResponse === 'Confirmed'}
                                  >
                                    ✅ Confirm
                                  </button>
                                  <button className="btn" style={{ padding: '6px 10px', fontSize: '11px', background: 'var(--input-bg)', color: 'var(--text-main)' }} onClick={() => updateCandidateResponse(interview._id, 'RescheduleRequested')}>
                                    🔁 Reschedule
                                  </button>
                                  <button className="btn btn-red" style={{ padding: '6px 10px', fontSize: '11px' }} onClick={() => updateCandidateResponse(interview._id, 'Declined')}>
                                    ❌ Decline
                                  </button>
                                </div>
                              </div>
                            )
                          })()}
                        </td>

                        <td>
                          {/* ✅ CHAT ICON RE-ADDED HERE */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                             <button onClick={() => openChat(app)} style={{ background: 'none', border: '1px solid var(--border-color)', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }} title="Chat">💬</button>
                             
                             {user.role === 'admin' ? (
                               app.status === 'Applied' ? (
                                 <div style={{ display: 'flex', gap: '5px' }}>
                                   <button className="btn btn-green" style={{ padding: '6px 10px', fontSize: '11px' }} onClick={() => updateStatus(app._id, 'Hired')}>
                                     Hire
                                   </button>
                                   <button className="btn btn-red" style={{ padding: '6px 10px', fontSize: '11px' }} onClick={() => updateStatus(app._id, 'Rejected')}>
                                     Reject
                                   </button>
                                 </div>
                               ) : (
                                 <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                   <span className={`status-pill status-${app.status.toLowerCase()}`}>{app.status}</span>
                                   <button
                                     style={{
                                       background: 'var(--input-bg)',
                                       border: 'none',
                                       padding: '6px 12px',
                                       borderRadius: '4px',
                                       cursor: 'pointer',
                                       fontSize: '12px',
                                       fontWeight: '500',
                                       display: 'flex',
                                       alignItems: 'center',
                                       gap: '5px',
                                       color: 'var(--text-main)',
                                     }}
                                     onClick={() => openEmailModal(app)}
                                   >
                                     ✉️ Send Email
                                   </button>
                                 </div>
                               )
                             ) : (
                               <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                 <span className={`status-pill status-${app.status.toLowerCase()}`}>{app.status === 'Applied' ? 'Pending' : app.status}</span>
                                 {app.status === 'Applied' && (
                                   <button style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '12px', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => handleWithdraw(app._id)}>
                                     Withdraw
                                   </button>
                                 )}
                               </div>
                             )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                        No applications found for this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default App