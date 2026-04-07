/**
 * ML Analyzer Module
 * Pattern detection, anomaly scoring, consistency indexing, and risk classification
 * All algorithms run in pure JS — no external ML library needed.
 */

// ─── Utility helpers ─────────────────────────────────────────────────────────

function mean(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function stdDev(arr) {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return Math.sqrt(arr.reduce((sum, v) => sum + (v - m) ** 2, 0) / (arr.length - 1));
}

function zScore(value, m, sd) {
  if (sd === 0) return 0;
  return (value - m) / sd;
}

function linearSlope(arr) {
  const n = arr.length;
  if (n < 2) return 0;
  const xMean = (n - 1) / 2;
  const yMean = mean(arr);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) {
    num += (i - xMean) * (arr[i] - yMean);
    den += (i - xMean) ** 2;
  }
  return den === 0 ? 0 : num / den;
}

// ─── Z-Score Anomaly Detection ───────────────────────────────────────────────

function detectAnomalies(weeklyData) {
  const scores = weeklyData.map(w => w.quizScore);
  const logins = weeklyData.map(w => w.logins);
  const times = weeklyData.map(w => w.timeOnPlatformMinutes);

  const anomalies = [];

  const scoreMean = mean(scores), scoreSD = stdDev(scores);
  const loginMean = mean(logins), loginSD = stdDev(logins);
  const timeMean = mean(times), timeSD = stdDev(times);

  weeklyData.forEach((w, i) => {
    const scoreZ = zScore(w.quizScore, scoreMean, scoreSD);
    const loginZ = zScore(w.logins, loginMean, loginSD);
    const timeZ = zScore(w.timeOnPlatformMinutes, timeMean, timeSD);

    if (scoreZ < -1.5) {
      anomalies.push({ week: w.week, type: 'score_drop', severity: Math.abs(scoreZ) > 2 ? 'high' : 'medium', detail: `Quiz score dropped to ${w.quizScore.toFixed(1)} (z=${scoreZ.toFixed(2)})` });
    }
    if (loginZ < -1.5) {
      anomalies.push({ week: w.week, type: 'login_drop', severity: Math.abs(loginZ) > 2 ? 'high' : 'medium', detail: `Logins fell to ${w.logins} (z=${loginZ.toFixed(2)})` });
    }
    if (timeZ < -1.5) {
      anomalies.push({ week: w.week, type: 'time_drop', severity: Math.abs(timeZ) > 2 ? 'high' : 'medium', detail: `Time on platform dropped to ${w.timeOnPlatformMinutes} min (z=${timeZ.toFixed(2)})` });
    }
  });

  return anomalies;
}

// ─── Moving-Average Trend ────────────────────────────────────────────────────

function movingAverage(arr, window = 3) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    const start = Math.max(0, i - window + 1);
    const slice = arr.slice(start, i + 1);
    result.push(+(mean(slice).toFixed(2)));
  }
  return result;
}

function detectTrend(weeklyData) {
  const scores = weeklyData.map(w => w.quizScore);
  const slope = linearSlope(scores);

  // Use second half vs first half comparison too
  const half = Math.floor(scores.length / 2);
  const firstHalf = mean(scores.slice(0, half));
  const secondHalf = mean(scores.slice(half));
  const diff = secondHalf - firstHalf;

  let direction;
  if (slope > 1.5 && diff > 5) direction = 'improving';
  else if (slope < -1.5 && diff < -5) direction = 'declining';
  else direction = 'stable';

  return {
    direction,
    slope: +slope.toFixed(3),
    firstHalfAvg: +firstHalf.toFixed(2),
    secondHalfAvg: +secondHalf.toFixed(2),
    movingAverageScores: movingAverage(scores),
    movingAverageLogins: movingAverage(weeklyData.map(w => w.logins)),
    movingAverageTime: movingAverage(weeklyData.map(w => w.timeOnPlatformMinutes))
  };
}

// ─── Consistency Index ───────────────────────────────────────────────────────

function consistencyIndex(weeklyData) {
  const scores = weeklyData.map(w => w.quizScore);
  const logins = weeklyData.map(w => w.logins);
  const times = weeklyData.map(w => w.timeOnPlatformMinutes);

  // Coefficient of variation (lower = more consistent)
  const cv = (arr) => {
    const m = mean(arr);
    if (m === 0) return 1;
    return stdDev(arr) / m;
  };

  const scoreCv = cv(scores);
  const loginCv = cv(logins);
  const timeCv = cv(times);

  // Combined consistency: 0..100 (100 = perfectly consistent)
  const avgCv = (scoreCv * 0.4 + loginCv * 0.3 + timeCv * 0.3);
  const consistencyScore = Math.max(0, Math.min(100, +(100 * (1 - avgCv)).toFixed(1)));

  return {
    consistencyScore,
    scoreVariation: +(scoreCv * 100).toFixed(1),
    loginVariation: +(loginCv * 100).toFixed(1),
    timeVariation: +(timeCv * 100).toFixed(1)
  };
}

// ─── Engagement Score ────────────────────────────────────────────────────────

function engagementScore(weeklyData) {
  const avgScore = mean(weeklyData.map(w => w.quizScore));
  const avgLogins = mean(weeklyData.map(w => w.logins));
  const avgTime = mean(weeklyData.map(w => w.timeOnPlatformMinutes));
  const avgResources = mean(weeklyData.map(w => w.resourcesAccessed));
  const submissionRate = mean(weeklyData.map(w => w.assignmentSubmitted)) * 100;

  // Normalize each metric to 0-100
  const scoreNorm = avgScore; // already 0-100
  const loginNorm = Math.min(100, (avgLogins / 7) * 100);
  const timeNorm = Math.min(100, (avgTime / 300) * 100);
  const resourceNorm = Math.min(100, (avgResources / 12) * 100);

  const engagement = +(scoreNorm * 0.30 + loginNorm * 0.20 + timeNorm * 0.20 + resourceNorm * 0.15 + submissionRate * 0.15).toFixed(1);

  return {
    overall: Math.min(100, engagement),
    avgQuizScore: +avgScore.toFixed(1),
    avgLogins: +avgLogins.toFixed(1),
    avgTimeMinutes: +avgTime.toFixed(0),
    avgResources: +avgResources.toFixed(1),
    submissionRate: +submissionRate.toFixed(1)
  };
}

// ─── Risk Classifier ─────────────────────────────────────────────────────────

function classifyRisk(consistency, trend, engagement, anomalies) {
  let riskPoints = 0;

  // Consistency
  if (consistency.consistencyScore < 40) riskPoints += 3;
  else if (consistency.consistencyScore < 60) riskPoints += 2;
  else if (consistency.consistencyScore < 75) riskPoints += 1;

  // Trend
  if (trend.direction === 'declining') riskPoints += 3;
  else if (trend.direction === 'stable' && engagement.overall < 50) riskPoints += 1;

  // Engagement
  if (engagement.overall < 35) riskPoints += 3;
  else if (engagement.overall < 50) riskPoints += 2;
  else if (engagement.overall < 65) riskPoints += 1;

  // Anomalies
  const highAnomalies = anomalies.filter(a => a.severity === 'high').length;
  if (highAnomalies >= 3) riskPoints += 2;
  else if (highAnomalies >= 1) riskPoints += 1;

  let riskLevel, riskColor;
  if (riskPoints >= 7) { riskLevel = 'High'; riskColor = '#ff4757'; }
  else if (riskPoints >= 4) { riskLevel = 'Medium'; riskColor = '#ffa502'; }
  else { riskLevel = 'Low'; riskColor = '#2ed573'; }

  return { riskLevel, riskPoints, riskColor };
}

// ─── Recommendations Engine ─────────────────────────────────────────────────

function generateRecommendations(consistency, trend, engagement, anomalies) {
  const recs = [];

  if (trend.direction === 'declining') {
    recs.push({ icon: '📉', text: 'Your quiz scores show a declining trend. Consider reviewing earlier topics and visiting office hours.' });
  }
  if (engagement.avgLogins < 3) {
    recs.push({ icon: '🔑', text: 'Your login frequency is below average. Try to log in at least 4 times per week to stay on track.' });
  }
  if (engagement.avgTimeMinutes < 60) {
    recs.push({ icon: '⏱️', text: 'You\'re spending less time on the platform than peers. Aim for at least 2 hours per week.' });
  }
  if (engagement.submissionRate < 70) {
    recs.push({ icon: '📝', text: 'Some assignments are missing. Submitting all assignments is critical for your final grade.' });
  }
  if (consistency.consistencyScore < 50) {
    recs.push({ icon: '📊', text: 'Your learning pattern is inconsistent. Try to establish a regular study schedule.' });
  }
  if (engagement.avgResources < 4) {
    recs.push({ icon: '📚', text: 'Explore more course resources like lecture videos and practice quizzes to strengthen understanding.' });
  }
  if (trend.direction === 'improving') {
    recs.push({ icon: '🌟', text: 'Great progress! Your scores are improving. Keep up the consistent effort.' });
  }
  if (consistency.consistencyScore > 80 && engagement.overall > 70) {
    recs.push({ icon: '🏆', text: 'Excellent consistency and engagement! You\'re on track for a strong finish.' });
  }

  if (recs.length === 0) {
    recs.push({ icon: '✅', text: 'You\'re doing well overall. Continue maintaining your current study habits.' });
  }

  return recs;
}

// ─── Main Analysis Function ──────────────────────────────────────────────────

function analyzeStudent(student) {
  const { weeklyData } = student;

  const anomalies = detectAnomalies(weeklyData);
  const trend = detectTrend(weeklyData);
  const consistency = consistencyIndex(weeklyData);
  const engagement = engagementScore(weeklyData);
  const risk = classifyRisk(consistency, trend, engagement, anomalies);
  const recommendations = generateRecommendations(consistency, trend, engagement, anomalies);

  return {
    studentId: student.id,
    studentName: student.name,
    className: student.className,
    classId: student.classId,
    anomalies,
    trend,
    consistency,
    engagement,
    risk,
    recommendations,
    weeklyData
  };
}

// ─── Batch Analysis ──────────────────────────────────────────────────────────

function analyzeAllStudents(students) {
  return students.map(s => analyzeStudent(s));
}

function getClassSummary(analyses, classId) {
  const classStudents = classId ? analyses.filter(a => a.classId === classId) : analyses;
  const total = classStudents.length;
  if (total === 0) return null;

  const highRisk = classStudents.filter(a => a.risk.riskLevel === 'High').length;
  const mediumRisk = classStudents.filter(a => a.risk.riskLevel === 'Medium').length;
  const lowRisk = classStudents.filter(a => a.risk.riskLevel === 'Low').length;

  return {
    totalStudents: total,
    highRisk,
    mediumRisk,
    lowRisk,
    avgConsistency: +(mean(classStudents.map(a => a.consistency.consistencyScore)).toFixed(1)),
    avgEngagement: +(mean(classStudents.map(a => a.engagement.overall)).toFixed(1)),
    avgQuizScore: +(mean(classStudents.map(a => a.engagement.avgQuizScore)).toFixed(1)),
    riskDistribution: { high: highRisk, medium: mediumRisk, low: lowRisk }
  };
}

module.exports = { analyzeStudent, analyzeAllStudents, getClassSummary };
