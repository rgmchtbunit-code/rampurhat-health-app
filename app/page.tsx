'use client';

import { useState, useEffect } from 'react';

// Define types
type User = {
  name: string;
  tu: string;
  designation: 'ANM' | 'CHO';
};

type Question = {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
};

type Answer = {
  questionId: number;
  selectedOption: number | null;
};

type TestResult = {
  score: number;
  answers: Answer[];
  totalQuestions: number;
};

type AdminReport = {
  name: string;
  tu: string;
  designation: string;
  preTestScore: number;
  postTestScore: number;
  rank: number;
};

const NTEPExamApp = () => {
  const [currentView, setCurrentView] = useState<'login' | 'preTest' | 'postTest' | 'results' | 'admin'>('login');
  const [user, setUser] = useState<User | null>(null);
  const [testAnswers, setTestAnswers] = useState<Answer[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number>(600); // 10 minutes in seconds
  const [testType, setTestType] = useState<'pre' | 'post'>('pre');
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [preTestResults, setPreTestResults] = useState<TestResult | null>(null);
  const [postTestResults, setPostTestResults] = useState<TestResult | null>(null);

  // Sample questions for the exam
  const questions: Question[] = [
    {
      id: 1,
      question: "What does NTEP stand for?",
      options: ["National Tuberculosis Elimination Program", "National Typhoid Eradication Program", "National Treatment Enhancement Program", "National Testing Evaluation Program"],
      correctAnswer: 0
    },
    {
      id: 2,
      question: "How many hours should sputum samples be transported to the laboratory?",
      options: ["Within 2 hours", "Within 4 hours", "Within 6 hours", "Within 8 hours"],
      correctAnswer: 1
    },
    {
      id: 3,
      question: "What is the recommended treatment duration for new TB patients under NTEP?",
      options: ["3 months", "4 months", "6 months", "8 months"],
      correctAnswer: 2
    },
    {
      id: 4,
      question: "Which diagnostic method is preferred for pediatric TB cases?",
      options: ["Sputum microscopy", "Chest X-ray", "GeneXpert", "TST/Mantoux test"],
      correctAnswer: 2
    },
    {
      id: 5,
      question: "What does RNTCP stand for?",
      options: ["Revised National Tuberculosis Control Program", "Rapid National Tuberculosis Control Program", "Revised National Treatment Control Program", "Rural National Tuberculosis Control Program"],
      correctAnswer: 0
    },
    {
      id: 6,
      question: "Under NTEP, how many doses of anti-TB drugs should be directly observed?",
      options: ["All doses", "At least 50% of doses", "Intensive phase only", "Continuation phase only"],
      correctAnswer: 2
    },
    {
      id: 7,
      question: "Which category of TB patients receives 2HRZE + 4HR treatment regimen?",
      options: ["Category I", "Category II", "New smear-positive", "Retreatment"],
      correctAnswer: 2
    },
    {
      id: 8,
      question: "What is the minimum duration of treatment for a patient who becomes smear-negative?",
      options: ["4 months", "6 months", "8 months", "Treatment continues until completion"],
      correctAnswer: 3
    },
    {
      id: 9,
      question: "How often should patients on Category I treatment be followed up?",
      options: ["Weekly", "Fortnightly", "Monthly", "Quarterly"],
      correctAnswer: 2
    },
    {
      id: 10,
      question: "Which is NOT a component of the NTEP strategy?",
      options: ["DOTS", "Laboratory network", "Drug supply management", "Private hospital regulation"],
      correctAnswer: 3
    }
  ];

  // Timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (currentView === 'preTest' || currentView === 'postTest') {
      if (timeLeft > 0) {
        timer = setTimeout(() => {
          setTimeLeft(timeLeft - 1);
        }, 1000);
      } else {
        handleTestSubmit();
      }
    }
    return () => clearTimeout(timer);
  }, [timeLeft, currentView]);

  // Format time for display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate progress percentage
  const calculateProgress = () => {
    return ((currentQuestionIndex + 1) / questions.length) * 100;
  };

  // Initialize answers array
  useEffect(() => {
    if (currentView === 'preTest' || currentView === 'postTest') {
      const initialAnswers = questions.map(q => ({
        questionId: q.id,
        selectedOption: null
      }));
      setTestAnswers(initialAnswers);
    }
  }, [currentView]);

  const handleLogin = (userData: User) => {
    setUser(userData);
    setCurrentView('preTest');
    setTestType('pre');
    setTimeLeft(600); // Reset timer
  };

  const handleAnswerSelect = (questionId: number, optionIndex: number) => {
    setTestAnswers(prev => prev.map(answer => 
      answer.questionId === questionId ? {...answer, selectedOption: optionIndex} : answer
    ));
  };

  const goToNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleTestSubmit = () => {
    const score = testAnswers.reduce((acc, answer) => {
      const question = questions.find(q => q.id === answer.questionId);
      return acc + (answer.selectedOption === question?.correctAnswer ? 1 : 0);
    }, 0);

    const result: TestResult = {
      score,
      answers: [...testAnswers],
      totalQuestions: questions.length
    };

    if (testType === 'pre') {
      setPreTestResults(result);
      setCurrentView('postTest');
      setTestType('post');
      setTimeLeft(600); // Reset timer for post-test
      setCurrentQuestionIndex(0);
    } else {
      setPostTestResults(result);
      setCurrentView('results');
    }
  };

  const handleAdminLogin = () => {
    if (adminPassword === 'Rph123') {
      setIsAdminAuthenticated(true);
      setCurrentView('admin');
    }
  };

  const renderLoginScreen = () => {
    const [name, setName] = useState('');
    const [tu, setTu] = useState('');
    const [designation, setDesignation] = useState<'ANM' | 'CHO'>('ANM');
    
    const TUs = [
      "Rampurhat I", "Rampurhat II", 
      "Nalhati I", "Nalhati II", 
      "Murarai I", "Murarai II", 
      "Mayureswar I", "Mayureswar II"
    ];

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (name && tu) {
        handleLogin({ name, tu, designation });
      }
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md transform transition-all duration-500 hover:scale-[1.02]">
          <div className="text-center mb-8">
            <div className="mx-auto bg-gradient-to-r from-blue-500 to-indigo-600 text-white w-16 h-16 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-800">NTEP Guidelines Exam</h1>
            <p className="text-gray-600 mt-2">Organised by NTEP Unit of Rampurhat HD</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Training Unit (TU)</label>
                <select
                  value={tu}
                  onChange={(e) => setTu(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Training Unit</option>
                  {TUs.map(tu => (
                    <option key={tu} value={tu}>{tu}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDesignation('ANM')}
                    className={`py-2 px-4 rounded-lg border ${
                      designation === 'ANM' 
                        ? 'bg-blue-500 text-white border-blue-500' 
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    ANM
                  </button>
                  <button
                    type="button"
                    onClick={() => setDesignation('CHO')}
                    className={`py-2 px-4 rounded-lg border ${
                      designation === 'CHO' 
                        ? 'bg-blue-500 text-white border-blue-500' 
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    CHO/PHN
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-8 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105"
            >
              Start Pre-Test
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Admin Access</span>
              <button 
                onClick={() => setCurrentView('admin')}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTestScreen = () => {
    const currentQuestion = questions[currentQuestionIndex];
    const currentAnswer = testAnswers.find(a => a.questionId === currentQuestion.id);

    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-xl font-bold text-gray-800">
                  {testType === 'pre' ? 'Pre-Training' : 'Post-Training'} Test
                </h1>
                <p className="text-gray-600">{user?.name} • {user?.tu} • {user?.designation}</p>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm text-gray-600">Time Remaining</div>
                  <div className={`text-2xl font-bold ${timeLeft < 60 ? 'text-red-500' : 'text-gray-800'}`}>
                    {formatTime(timeLeft)}
                  </div>
                </div>
                
                <div className="relative w-16 h-16">
                  <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#e6e6e6"
                      strokeWidth="2"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke={timeLeft < 60 ? "#ef4444" : "#3b82f6"}
                      strokeWidth="2"
                      strokeDasharray={`${(timeLeft / 600) * 100}, 100`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                    {Math.round((timeLeft / 60) % 60)}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
                <span>{Math.round(calculateProgress())}% Complete</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${calculateProgress()}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 transform transition-all duration-300 hover:shadow-xl">
            <div className="mb-4">
              <div className="inline-block bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full mb-2">
                Question {currentQuestionIndex + 1}
              </div>
              <h2 className="text-lg font-semibold text-gray-800">{currentQuestion.question}</h2>
            </div>

            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(currentQuestion.id, index)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                    currentAnswer?.selectedOption === index
                      ? 'border-blue-500 bg-blue-50 text-blue-800'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${
                      currentAnswer?.selectedOption === index
                        ? 'border-blue-500 bg-blue-500 text-white'
                        : 'border-gray-300'
                    }`}>
                      {String.fromCharCode(65 + index)}
                    </div>
                    <span>{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={goToPreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className={`px-6 py-3 rounded-lg font-medium ${
                currentQuestionIndex === 0
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Previous
            </button>
            
            {currentQuestionIndex === questions.length - 1 ? (
              <button
                onClick={handleTestSubmit}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-medium hover:from-green-600 hover:to-emerald-700 transition-all duration-300"
              >
                Submit Test
              </button>
            ) : (
              <button
                onClick={goToNextQuestion}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 transition-all duration-300"
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderResultsScreen = () => {
    if (!preTestResults || !postTestResults) return null;

    const improvement = postTestResults.score - preTestResults.score;

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <div className="text-center mb-8">
              <div className="mx-auto bg-gradient-to-r from-purple-500 to-pink-600 text-white w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-gray-800">Test Results</h1>
              <p className="text-gray-600 mt-2">{user?.name} • {user?.tu} • {user?.designation}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">{preTestResults.score}/10</div>
                <div className="text-gray-700 font-medium">Pre-Test Score</div>
                <div className="text-sm text-gray-600 mt-1">({preTestResults.score * 10}%)</div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">{postTestResults.score}/10</div>
                <div className="text-gray-700 font-medium">Post-Test Score</div>
                <div className="text-sm text-gray-600 mt-1">({postTestResults.score * 10}%)</div>
              </div>

              <div className={`p-6 rounded-xl text-center ${
                improvement >= 0 ? 'bg-gradient-to-br from-green-50 to-green-100' : 'bg-gradient-to-br from-red-50 to-red-100'
              }`}>
                <div className={`text-3xl font-bold mb-2 ${
                  improvement >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {improvement >= 0 ? '+' : ''}{improvement}
                </div>
                <div className="text-gray-700 font-medium">Improvement</div>
                <div className="text-sm text-gray-600 mt-1">
                  {improvement >= 0 ? 'Improved!' : 'Needs Work'}
                </div>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => setCurrentView('login')}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg font-medium hover:from-purple-600 hover:to-pink-700 transition-all duration-300"
              >
                Take Another Test
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Detailed Analysis</h2>
            
            <div className="space-y-4">
              {questions.map((question, index) => {
                const preAnswer = preTestResults.answers.find(a => a.questionId === question.id);
                const postAnswer = postTestResults.answers.find(a => a.questionId === question.id);
                
                const preCorrect = preAnswer?.selectedOption === question.correctAnswer;
                const postCorrect = postAnswer?.selectedOption === question.correctAnswer;
                
                return (
                  <div key={question.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800 mb-2">{question.question}</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <div className="text-sm font-medium text-gray-700 mb-1">Pre-Test Answer:</div>
                            <div className={`p-2 rounded-lg text-sm ${
                              preCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {preAnswer?.selectedOption !== null 
                                ? question.options[preAnswer.selectedOption] 
                                : 'Not answered'}
                              {!preCorrect && preAnswer?.selectedOption !== null && (
                                <div className="mt-1 text-xs opacity-75">
                                  Correct: {question.options[question.correctAnswer]}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div>
                            <div className="text-sm font-medium text-gray-700 mb-1">Post-Test Answer:</div>
                            <div className={`p-2 rounded-lg text-sm ${
                              postCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {postAnswer?.selectedOption !== null 
                                ? question.options[postAnswer.selectedOption] 
                                : 'Not answered'}
                              {!postCorrect && postAnswer?.selectedOption !== null && (
                                <div className="mt-1 text-xs opacity-75">
                                  Correct: {question.options[question.correctAnswer]}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAdminPanel = () => {
    if (!isAdminAuthenticated) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
            <div className="text-center mb-6">
              <div className="mx-auto bg-gradient-to-r from-gray-500 to-gray-700 text-white w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-800">Admin Panel</h1>
              <p className="text-gray-600 mt-2">Enter password to access reports</p>
            </div>

            <div className="space-y-4">
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter admin password"
              />
              <button
                onClick={handleAdminLogin}
                className="w-full bg-gradient-to-r from-gray-600 to-gray-800 text-white py-3 rounded-lg font-medium hover:from-gray-700 hover:to-gray-900 transition-all duration-300"
              >
                Login
              </button>
            </div>

            <button
              onClick={() => setCurrentView('login')}
              className="w-full mt-4 text-blue-600 hover:text-blue-800"
            >
              Back to Login
            </button>
          </div>
        </div>
      );
    }

    // Mock data for admin report
    const mockReports: AdminReport[] = [
      { name: "John Doe", tu: "Rampurhat I", designation: "ANM", preTestScore: 7, postTestScore: 9, rank: 1 },
      { name: "Jane Smith", tu: "Rampurhat I", designation: "CHO", preTestScore: 5, postTestScore: 8, rank: 2 },
      { name: "Robert Johnson", tu: "Nalhati I", designation: "ANM", preTestScore: 6, postTestScore: 7, rank: 1 },
      { name: "Emily Davis", tu: "Nalhati I", designation: "CHO", preTestScore: 8, postTestScore: 9, rank: 2 },
      { name: "Michael Wilson", tu: "Murarai I", designation: "ANM", preTestScore: 4, postTestScore: 6, rank: 1 },
    ];

    const TUs = [
      "Rampurhat I", "Rampurhat II", 
      "Nalhati I", "Nalhati II", 
      "Murarai I", "Murarai II", 
      "Mayureswar I", "Mayureswar II"
    ];

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
                <p className="text-gray-600">NTEP Guidelines Examination Reports</p>
              </div>
              <button
                onClick={() => {
                  setIsAdminAuthenticated(false);
                  setAdminPassword('');
                  setCurrentView('login');
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
            {TUs.map((tu, index) => {
              const tuReports = mockReports.filter(report => report.tu === tu);
              const avgPre = tuReports.reduce((sum, r) => sum + r.preTestScore, 0) / tuReports.length || 0;
              const avgPost = tuReports.reduce((sum, r) => sum + r.postTestScore, 0) / tuReports.length || 0;
              
              return (
                <div key={index} className="bg-white rounded-xl shadow-lg p-6 transform transition-all duration-300 hover:scale-105">
                  <h3 className="font-bold text-gray-800 mb-2">{tu}</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Participants:</span>
                      <span className="font-medium">{tuReports.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Avg Pre-Test:</span>
                      <span className="font-medium">{avgPre.toFixed(1)}/10</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Avg Post-Test:</span>
                      <span className="font-medium">{avgPost.toFixed(1)}/10</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Improvement:</span>
                      <span className="font-medium text-green-600">+{(avgPost - avgPre).toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">All Participants Report</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TU</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Designation</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pre-Test</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Post-Test</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Improvement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {mockReports.map((report, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            report.rank === 1 ? 'bg-yellow-100 text-yellow-800' :
                            report.rank === 2 ? 'bg-gray-200 text-gray-800' :
                            report.rank === 3 ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {report.rank}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{report.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.tu}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.designation}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.preTestScore}/10</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.postTestScore}/10</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`font-medium ${
                          (report.postTestScore - report.preTestScore) >= 0 
                            ? 'text-green-600' 
                            : 'text-red-600'
                        }`}>
                          {(report.postTestScore - report.preTestScore) >= 0 ? '+' : ''}
                          {report.postTestScore - report.preTestScore}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  switch (currentView) {
    case 'login':
      return renderLoginScreen();
    case 'preTest':
    case 'postTest':
      return renderTestScreen();
    case 'results':
      return renderResultsScreen();
    case 'admin':
      return renderAdminPanel();
    default:
      return renderLoginScreen();
  }
};

export default NTEPExamApp;
