import React, { useState } from 'react';
import axios from 'axios';

const semestersByYear = {
  'First Year': ['First Semester', 'Second Semester'],
  'Second Year': ['Third Semester', 'Fourth Semester'],
  'Third Year': ['Fifth Semester', 'Sixth Semester'],
  'Fourth Year': ['Seventh Semester', 'Eighth Semester'],
};

const subjectsByCourseAndSemester = {
  'ChE': {
    'First Semester': ['Engineering Mathematics I', 'Physics', 'Chemistry', 'Engineering Graphics'],
    'Second Semester': ['Engineering Mathematics II', 'Mechanics of Solids', 'Basic Electrical Engineering', 'Environmental Science'],
  },
  'CE': {
    'First Semester': ['Engineering Mathematics I', 'Physics', 'Chemistry', 'Engineering Graphics'],
    'Second Semester': ['Engineering Mathematics II', 'Mechanics of Solids', 'Basic Electrical Engineering', 'Environmental Science'],
  },
  'EEE': {
    'First Semester': ['Engineering Mathematics I', 'Physics', 'Chemistry', 'Basic Electronics'],
    'Second Semester': ['Engineering Mathematics II', 'Circuit Theory', 'Electrical Machines I', 'Environmental Science'],
  },
  'ECE': {
    'First Semester': ['Mathematics-I', 'Modern Physics', 'Programming for Problem Solving', 'Electronic Devices', 'Workshop/Manufacturing Practices', 'Programming for Problem Solving Lab', 'Environmental Sciences'],
    'Second Semester': ['Mathematics-II', 'Engineering Chemistry', 'English', 'Basic Electrical Engineering', 'Engineering Graphics and Design', 'English Communication Lab'],
    'Third Semester': ['Mathematics-III', 'Network Theory', 'Signals and Systems', 'Electromagnetic Waves and Transmission Lines', 'Digital Logic Design', 'Analog Circuits', 'Basic Electrical Engineering Lab', 'Electronic Devices Lab', 'Entrepreneurship and Design Thinking', 'Constitution of India', 'Simulation Lab'],
    'Fourth Semester': ['Linear Control Systems', 'Probability Theory and Stochastic Process', 'Managerial Economics and Accountancy', 'IC Applications', 'Analog Communications', 'Digital Logic Design Lab', 'Analog Circuits Lab', 'IC Applications Lab', 'Python Programming', 'NSS/NCC/NSO Activities'],
    'Fifth Semester': ['Computer Organization & Architecture', 'Microprocessors and Microcontrollers', 'Digital Signal Processing', 'Antennas and Wave Propagation', 'Digital Communications', 'Microprocessors and Microcontrollers Lab', 'Digital Signal Processing Lab', 'Analog and Digital Communications Lab', 'Web Design and Development', 'Universal Human Values'],
    'Sixth Semester': ['Microwave Engineering', 'Computer Networks', 'Professional Elective-I', 'Professional Elective-II', 'Open Elective-1 (Through MOOCS)', 'Open Elective-2 (Through MOOCS)', 'Microwave Engineering Lab', 'Computer Networks Lab', 'Internet of Things and Applications', 'Professional Ethics in Engineering'],
    'Seventh Semester': ['Digital Image and Video Processing', 'Professional Elective-III', 'Professional Elective-IV', 'Professional Elective-V', 'Open Elective-III (Through MOOCS)', 'Open Elective-IV (Through MOOCS)', 'Machine Learning'],
    'Eighth Semester': ['Project Work and Internship'],
  },
  'ME': {
    'First Semester': ['Engineering Mathematics I', 'Physics', 'Chemistry', 'Engineering Graphics'],
    'Second Semester': ['Engineering Mathematics II', 'Mechanics of Solids', 'Thermodynamics', 'Environmental Science'],
  },
  'CSE': {
    'First Semester': ['Engineering Mathematics I', 'Physics', 'Chemistry', 'Introduction to Programming'],
    'Second Semester': ['Engineering Mathematics II', 'Data Structures', 'Computer Organization', 'Environmental Science'],
  },
  'CSE-AI': {
    'First Semester': ['Engineering Mathematics I', 'Physics', 'Chemistry', 'Introduction to Programming'],
    'Second Semester': ['Engineering Mathematics II', 'Data Structures', 'Artificial Intelligence Basics', 'Environmental Science'],
  },
};

const App = () => {
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('');
  const [semester, setSemester] = useState('');
  const [subject, setSubject] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // Upload states
  const [uploadCourse, setUploadCourse] = useState('');
  const [uploadYear, setUploadYear] = useState('');
  const [uploadSemester, setUploadSemester] = useState('');
  const [uploadSubject, setUploadSubject] = useState('');
  const [uploadYearOfExam, setUploadYearOfExam] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  const courses = Object.keys(subjectsByCourseAndSemester);
  const years = Object.keys(semestersByYear);
  const semesters = year ? semestersByYear[year] : [];
  const subjects = course && semester ? subjectsByCourseAndSemester[course]?.[semester] || [] : [];
  const uploadSemesters = uploadYear ? semestersByYear[uploadYear] : [];
  const uploadSubjects = uploadCourse && uploadSemester ? subjectsByCourseAndSemester[uploadCourse]?.[uploadSemester] || [] : [];

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/papers`, {
        params: { course, year, semester, subject }
      });
      setSearchResults(response.data);
    } catch (err) {
      setError('Failed to fetch papers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError('Please select a PDF file.');
      return;
    }
    if (!uploadYearOfExam || uploadYearOfExam < 2000 || uploadYearOfExam > 2025) {
      setUploadError('Please enter a valid exam year (2000-2025).');
      return;
    }
    setLoading(true);
    setUploadError('');
    setUploadSuccess('');
    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('course', uploadCourse);
    formData.append('year', uploadYear);
    formData.append('semester', uploadSemester);
    formData.append('subject', uploadSubject);
    formData.append('yearOfExam', uploadYearOfExam);
    formData.append('uploadedBy', 'admin'); // Replace with auth user later
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/papers`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadSuccess('Paper uploaded successfully!');
      // Reset form
      setUploadCourse('');
      setUploadYear('');
      setUploadSemester('');
      setUploadSubject('');
      setUploadYearOfExam('');
      setUploadFile(null);
      // Refresh search results if matching current filters
      if (course === uploadCourse && year === uploadYear && semester === uploadSemester && subject === uploadSubject) {
        handleSearch(e);
      }
    } catch (err) {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 min-h-screen bg-gray-100">
      <h1 className="text-3xl font-bold text-center mb-6">Senior QP</h1>
      
      {/* Search Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Search Question Papers</h2>
        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Course</label>
              <select
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setYear('');
                  setSemester('');
                  setSubject('');
                }}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                aria-label="Select Course"
              >
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Year</label>
              <select
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setSemester('');
                  setSubject('');
                }}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                disabled={!course}
                aria-label="Select Year"
              >
                <option value="">Select Year</option>
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Semester</label>
              <select
                value={semester}
                onChange={(e) => {
                  setSemester(e.target.value);
                  setSubject('');
                }}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                disabled={!year}
                aria-label="Select Semester"
              >
                <option value="">Select Semester</option>
                {semesters.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                disabled={!semester}
                aria-label="Select Subject"
              >
                <option value="">Select Subject</option>
                {subjects.map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 disabled:bg-gray-400"
            disabled={!subject || loading}
          >
            {loading ? 'Searching...' : 'Search Question Papers'}
          </button>
        </form>
        {error && <p className="mt-4 text-red-600">{error}</p>}
      </div>

      {/* Upload Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Upload Question Paper</h2>
        <form onSubmit={handleUpload}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Course</label>
              <select
                value={uploadCourse}
                onChange={(e) => {
                  setUploadCourse(e.target.value);
                  setUploadYear('');
                  setUploadSemester('');
                  setUploadSubject('');
                }}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                aria-label="Select Upload Course"
              >
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Year</label>
              <select
                value={uploadYear}
                onChange={(e) => {
                  setUploadYear(e.target.value);
                  setUploadSemester('');
                  setUploadSubject('');
                }}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                disabled={!uploadCourse}
                aria-label="Select Upload Year"
              >
                <option value="">Select Year</option>
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Semester</label>
              <select
                value={uploadSemester}
                onChange={(e) => {
                  setUploadSemester(e.target.value);
                  setUploadSubject('');
                }}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                disabled={!uploadYear}
                aria-label="Select Upload Semester"
              >
                <option value="">Select Semester</option>
                {uploadSemesters.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Subject</label>
              <select
                value={uploadSubject}
                onChange={(e) => setUploadSubject(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                disabled={!uploadSemester}
                aria-label="Select Upload Subject"
              >
                <option value="">Select Subject</option>
                {uploadSubjects.map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Year of Exam</label>
              <input
                type="number"
                value={uploadYearOfExam}
                onChange={(e) => setUploadYearOfExam(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                placeholder="e.g., 2024"
                min="2000"
                max="2025"
                aria-label="Year of Exam"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Question Paper (PDF)</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setUploadFile(e.target.files[0])}
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                aria-label="Upload PDF"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 disabled:bg-gray-400"
            disabled={!uploadSubject || !uploadYearOfExam || !uploadFile || loading}
          >
            {loading ? 'Uploading...' : 'Upload Question Paper'}
          </button>
        </form>
        {uploadError && <p className="mt-4 text-red-600">{uploadError}</p>}
        {uploadSuccess && <p className="mt-4 text-green-600">{uploadSuccess}</p>}
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Search Results</h2>
          <div className="grid grid-cols-1 gap-4">
            {searchResults.map((result) => (
              <div key={result._id} className="bg-white p-4 rounded-lg shadow-md">
                <h3 className="text-lg font-medium">{result.subject}</h3>
                <p className="text-sm text-gray-600">
                  Course: {result.course} | Year: {result.year} | Semester: {result.semester} | Exam Year: {result.yearOfExam}
                </p>
                <a
                  href={result.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-indigo-600 hover:underline"
                >
                  Download Paper
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;