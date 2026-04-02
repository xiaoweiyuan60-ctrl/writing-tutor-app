const UserActivity = require('../models/UserActivity');
const User = require('../models/User');
const Chapter = require('../models/Chapter');

// 开始学习会话
const startSession = async (req, res) => {
  try {
    const { chapterId } = req.body;
    const userId = req.user._id;

    const activity = await UserActivity.create({
      userId,
      chapterId,
      sessionStart: new Date()
    });

    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 结束学习会话
const endSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { duration, tokensUsed, dialogRounds, contactTeacherClicks, questionsAnswered } = req.body;

    const activity = await UserActivity.findById(sessionId);
    if (!activity) {
      return res.status(404).json({ message: '会话不存在' });
    }

    activity.sessionEnd = new Date();
    activity.duration = duration || 0;
    activity.tokensUsed = tokensUsed || 0;
    activity.dialogRounds = dialogRounds || 0;
    activity.contactTeacherClicks = contactTeacherClicks || 0;
    if (questionsAnswered) {
      activity.questionsAnswered = questionsAnswered;
    }

    await activity.save();

    // 更新用户统计
    const user = await User.findById(activity.userId);
    user.stats.totalUsageTime += duration || 0;
    user.stats.totalTokens += tokensUsed || 0;
    user.stats.dialogRounds += dialogRounds || 0;
    user.stats.contactTeacherClicks += contactTeacherClicks || 0;
    user.stats.lastActiveTime = new Date();
    await user.save();

    res.json({ message: '会话已结束', activity });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 记录联系老师点击
const recordContactTeacher = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    
    user.stats.contactTeacherClicks += 1;
    await user.save();

    res.json({ message: '已记录' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 获取用户日志（管理员）
const getUserLogs = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    
    const logs = await Promise.all(users.map(async (user) => {
      // 获取每个章节的使用时长
      const chapterStats = await UserActivity.aggregate([
        { $match: { userId: user._id } },
        {
          $group: {
            _id: '$chapterId',
            totalDuration: { $sum: '$duration' }
          }
        },
        { $sort: { totalDuration: -1 } }
      ]);

      let longestChapter = null;
      let shortestChapter = null;

      if (chapterStats.length > 0) {
        const longest = chapterStats[0];
        const shortest = chapterStats[chapterStats.length - 1];

        const longestChapterDoc = await Chapter.findById(longest._id);
        const shortestChapterDoc = await Chapter.findById(shortest._id);

        longestChapter = longestChapterDoc ? {
          name: `${longestChapterDoc.grade} ${longestChapterDoc.semester} ${longestChapterDoc.unit}`,
          duration: longest.totalDuration
        } : null;

        shortestChapter = shortestChapterDoc ? {
          name: `${shortestChapterDoc.grade} ${shortestChapterDoc.semester} ${shortestChapterDoc.unit}`,
          duration: shortest.totalDuration
        } : null;
      }

      return {
        userId: user._id,
        name: user.name,
        grade: user.grade,
        totalUsageTime: user.stats.totalUsageTime,
        totalTokens: user.stats.totalTokens,
        dialogRounds: user.stats.dialogRounds,
        loginDays: user.stats.loginDays,
        chaptersLearned: user.stats.chaptersLearned,
        firstUseTime: user.createdAt,
        lastUseTime: user.stats.lastActiveTime,
        contactTeacherClicks: user.stats.contactTeacherClicks,
        longestChapter,
        shortestChapter
      };
    }));

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 获取单个用户的详细活动记录（管理员）
const getUserActivityDetail = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const activities = await UserActivity.find({ userId })
      .populate('chapterId', 'grade semester unit')
      .sort({ sessionStart: -1 });

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

module.exports = {
  startSession,
  endSession,
  recordContactTeacher,
  getUserLogs,
  getUserActivityDetail
};
