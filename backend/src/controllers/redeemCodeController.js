const RedeemCode = require('../models/RedeemCode');
const ChapterAccess = require('../models/ChapterAccess');
const Chapter = require('../models/Chapter');

// 创建兑换码（管理员）
const createRedeemCode = async (req, res) => {
  try {
    const { code, chapterIds, isUniversal } = req.body;

    const codeExists = await RedeemCode.findOne({ code });
    if (codeExists) {
      return res.status(400).json({ message: '兑换码已存在' });
    }

    const redeemCode = await RedeemCode.create({
      code,
      chapterIds: isUniversal ? [] : chapterIds,
      isUniversal
    });

    res.status(201).json(redeemCode);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 获取所有兑换码（管理员）
const getRedeemCodes = async (req, res) => {
  try {
    const codes = await RedeemCode.find()
      .populate('chapterIds', 'grade semester unit')
      .sort({ createdAt: -1 });
    res.json(codes);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 更新兑换码（管理员）
const updateRedeemCode = async (req, res) => {
  try {
    const redeemCode = await RedeemCode.findById(req.params.id);

    if (!redeemCode) {
      return res.status(404).json({ message: '兑换码不存在' });
    }

    Object.assign(redeemCode, req.body);
    const updated = await redeemCode.save();

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 删除兑换码（管理员）
const deleteRedeemCode = async (req, res) => {
  try {
    const redeemCode = await RedeemCode.findById(req.params.id);

    if (!redeemCode) {
      return res.status(404).json({ message: '兑换码不存在' });
    }

    await redeemCode.deleteOne();
    res.json({ message: '兑换码已删除' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 使用兑换码
const useRedeemCode = async (req, res) => {
  try {
    const { code, chapterId } = req.body;
    const userId = req.user._id;

    const redeemCode = await RedeemCode.findOne({ code, isActive: true });

    if (!redeemCode) {
      return res.status(404).json({ message: '兑换码无效或已过期' });
    }

    // 检查章节是否存在
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ message: '章节不存在' });
    }

    // 检查兑换码是否适用于该章节
    if (!redeemCode.isUniversal && !redeemCode.chapterIds.includes(chapterId)) {
      return res.status(400).json({ message: '该兑换码不适用于此章节' });
    }

    // 检查用户是否已经使用过此兑换码
    const alreadyUsed = redeemCode.usedBy.some(
      u => u.userId.toString() === userId.toString()
    );

    if (!alreadyUsed) {
      redeemCode.usedBy.push({ userId });
      await redeemCode.save();
    }

    // 授予用户访问权限
    const existingAccess = await ChapterAccess.findOne({ userId, chapterId });
    
    if (!existingAccess) {
      await ChapterAccess.create({
        userId,
        chapterId,
        redeemCodeId: redeemCode._id
      });

      // 更新用户学习章节数
      const user = req.user;
      const userChapters = await ChapterAccess.countDocuments({ userId });
      user.stats.chaptersLearned = userChapters;
      await user.save();
    }

    res.json({ message: '兑换成功', chapter });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 检查章节访问权限
const checkChapterAccess = async (req, res) => {
  try {
    const { chapterId } = req.params;
    const userId = req.user._id;

    const access = await ChapterAccess.findOne({ userId, chapterId });
    res.json({ hasAccess: !!access || req.user.isAdmin });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

module.exports = {
  createRedeemCode,
  getRedeemCodes,
  updateRedeemCode,
  deleteRedeemCode,
  useRedeemCode,
  checkChapterAccess
};
