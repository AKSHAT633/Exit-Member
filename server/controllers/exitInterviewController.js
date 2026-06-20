const ExitInterview = require('../models/ExitInterview');
const Resignation   = require('../models/Resignation');
const User          = require('../models/TblEmployee');

exports.submitExitInterview = async (req, res) => {
  try {
    const { resignationId, reasonForLeaving, workCultureRating, managerSupportRating, wouldRejoin, improvements, isAnonymous } = req.body;

    const resignation = await Resignation.findByPk(resignationId);
    if (!resignation) return res.status(404).json({ message: 'Resignation not found' });

    // Mock Sentiment Analysis
    let score = 0;
    const feedbackText = (improvements || '').toLowerCase();
    const combinedRating = workCultureRating + managerSupportRating;
    score += (combinedRating - 6) / 4;

    const posKeywords = ['great', 'good', 'happy', 'love', 'excellent', 'fantastic', 'supportive', 'best', 'wonderful'];
    const negKeywords = ['bad', 'poor', 'worst', 'hard', 'toxic', 'stress', 'overwork', 'salary', 'ignore', 'slow'];
    posKeywords.forEach(word => { if (feedbackText.includes(word)) score += 0.15; });
    negKeywords.forEach(word => { if (feedbackText.includes(word)) score -= 0.15; });
    score = Math.max(-1.0, Math.min(1.0, score));

    const employee = await User.findByPk(req.user.id);
    const interview = await ExitInterview.create({
      employeeId: employee ? employee.emp_code : req.user.id,
      resignationId,
      reasonForLeaving,
      workCultureRating,
      managerSupportRating,
      wouldRejoin,
      improvements,
      isAnonymous,
      sentimentScore: score
    });

    await resignation.update({ exitInterviewCompleted: true });

    res.status(201).json(interview);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getExitInterviews = async (req, res) => {
  try {
    const interviews = await ExitInterview.findAll({
      include: [{ model: Resignation, as: 'resignation' }]
    });

    const scrubbed = await Promise.all(interviews.map(async (item) => {
      let employeeName = 'Anonymous';
      let department = 'Confidential';

      if (!item.isAnonymous) {
        const user = await User.findOne({ where: { emp_code: item.employeeId } });
        if (user) {
          employeeName = user.name;
          department = String(user.department_id);
        }
      }

      return {
        id: item.id,
        employeeName,
        department,
        reasonForLeaving: item.reasonForLeaving,
        workCultureRating: item.workCultureRating,
        managerSupportRating: item.managerSupportRating,
        wouldRejoin: item.wouldRejoin,
        improvements: item.improvements,
        sentimentScore: item.sentimentScore,
        createdAt: item.createdAt
      };
    }));

    res.json(scrubbed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getExitInterviewAnalytics = async (req, res) => {
  try {
    const interviews = await ExitInterview.findAll();
    const total = interviews.length;

    if (total === 0) {
      return res.json({
        totalExits: 0, averageCulture: 0, averageManager: 0,
        rejoinRates: { Yes: 0, No: 0, Maybe: 0 },
        sentimentDistribution: { Positive: 0, Neutral: 0, Negative: 0 }
      });
    }

    let sumCulture = 0, sumManager = 0;
    let rejoin = { Yes: 0, No: 0, Maybe: 0 };
    let sentiment = { Positive: 0, Neutral: 0, Negative: 0 };

    interviews.forEach(item => {
      sumCulture += item.workCultureRating;
      sumManager += item.managerSupportRating;
      if (rejoin[item.wouldRejoin] !== undefined) rejoin[item.wouldRejoin]++;
      if (item.sentimentScore > 0.25) sentiment.Positive++;
      else if (item.sentimentScore < -0.25) sentiment.Negative++;
      else sentiment.Neutral++;
    });

    res.json({
      totalExits: total,
      averageCulture: (sumCulture / total).toFixed(1),
      averageManager: (sumManager / total).toFixed(1),
      rejoinRates: rejoin,
      sentimentDistribution: sentiment
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
