const Chapter = require('../models/Chapter');
const RedeemCode = require('../models/RedeemCode');
const ChapterAccess = require('../models/ChapterAccess');
const fs = require('fs').promises;
const path = require('path');

// 获取所有章节（分级结构）
const getChapters = async (req, res) => {
  try {
    const chapters = await Chapter.find().sort({ grade: 1, semester: 1, unit: 1 });
    
    // 组织成树形结构
    const structure = {};
    chapters.forEach(chapter => {
      if (!structure[chapter.grade]) {
        structure[chapter.grade] = {};
      }
      if (!structure[chapter.grade][chapter.semester]) {
        structure[chapter.grade][chapter.semester] = [];
      }
      structure[chapter.grade][chapter.semester].push({
        _id: chapter._id,
        unit: chapter.unit,
        hasVideo: !!chapter.learningVideo?.url
      });
    });

    res.json(structure);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 获取单个章节详情
const getChapterById = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    
    if (!chapter) {
      return res.status(404).json({ message: '章节不存在' });
    }

    // 检查用户是否有权限访问
    const hasAccess = await ChapterAccess.findOne({
      userId: req.user._id,
      chapterId: chapter._id
    });

    if (!hasAccess && !req.user.isAdmin) {
      return res.status(403).json({ message: '没有访问权限，请先使用兑换码' });
    }

    res.json(chapter);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 创建章节（管理员）
const createChapter = async (req, res) => {
  try {
    const { grade, semester, unit } = req.body;

    const chapterExists = await Chapter.findOne({ grade, semester, unit });
    if (chapterExists) {
      return res.status(400).json({ message: '该章节已存在' });
    }

    const chapter = await Chapter.create({
      grade,
      semester,
      unit
    });

    res.status(201).json(chapter);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 更新章节（管理员）
const updateChapter = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);

    if (!chapter) {
      return res.status(404).json({ message: '章节不存在' });
    }

    Object.assign(chapter, req.body);
    chapter.updatedAt = Date.now();

    const updatedChapter = await chapter.save();
    res.json(updatedChapter);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 删除章节（管理员）
const deleteChapter = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);

    if (!chapter) {
      return res.status(404).json({ message: '章节不存在' });
    }

    // 删除相关文件
    if (chapter.learningVideo?.filename) {
      try {
        await fs.unlink(path.join(process.env.UPLOAD_PATH, 'videos', chapter.learningVideo.filename));
      } catch (err) {
        console.error('删除视频文件失败:', err);
      }
    }

    await chapter.deleteOne();
    res.json({ message: '章节已删除' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 上传学习视频
const uploadLearningVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '请选择文件' });
    }

    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) {
      return res.status(404).json({ message: '章节不存在' });
    }

    // 删除旧视频
    if (chapter.learningVideo?.filename) {
      try {
        await fs.unlink(path.join(process.env.UPLOAD_PATH, 'videos', chapter.learningVideo.filename));
      } catch (err) {
        console.error('删除旧视频失败:', err);
      }
    }

    chapter.learningVideo = {
      url: `/uploads/videos/${req.file.filename}`,
      filename: req.file.filename,
      duration: req.body.duration || 0
    };

    await chapter.save();
    res.json({ message: '视频上传成功', video: chapter.learningVideo });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 添加时间戳事件
const addTimestampEvent = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) {
      return res.status(404).json({ message: '章节不存在' });
    }

    const { timestamp, type, content } = req.body;
    chapter.timestampEvents.push({ timestamp, type, content });
    chapter.timestampEvents.sort((a, b) => a.timestamp - b.timestamp);

    await chapter.save();
    res.json(chapter.timestampEvents);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 更新时间戳事件
const updateTimestampEvent = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) {
      return res.status(404).json({ message: '章节不存在' });
    }

    const eventIndex = chapter.timestampEvents.findIndex(
      e => e._id.toString() === req.params.eventId
    );

    if (eventIndex === -1) {
      return res.status(404).json({ message: '事件不存在' });
    }

    Object.assign(chapter.timestampEvents[eventIndex], req.body);
    chapter.timestampEvents.sort((a, b) => a.timestamp - b.timestamp);

    await chapter.save();
    res.json(chapter.timestampEvents);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 删除时间戳事件
const deleteTimestampEvent = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) {
      return res.status(404).json({ message: '章节不存在' });
    }

    chapter.timestampEvents = chapter.timestampEvents.filter(
      e => e._id.toString() !== req.params.eventId
    );

    await chapter.save();
    res.json({ message: '事件已删除' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

module.exports = {
  getChapters,
  getChapterById,
  createChapter,
  updateChapter,
  deleteChapter,
  uploadLearningVideo,
  addTimestampEvent,
  updateTimestampEvent,
  deleteTimestampEvent
};
