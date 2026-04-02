const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// 用户注册
const register = async (req, res) => {
  try {
    const { name, grade, username, password } = req.body;

    // 检查用户是否已存在
    const userExists = await User.findOne({ username });
    if (userExists) {
      return res.status(400).json({ message: '用户名已存在' });
    }

    // 创建新用户
    const user = await User.create({
      name,
      grade,
      username,
      password
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        grade: user.grade,
        username: user.username,
        isAdmin: user.isAdmin,
        token: generateToken(user._id)
      });
    }
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 用户登录
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (user && (await user.matchPassword(password))) {
      // 更新登录统计
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const lastLogin = user.stats.lastLoginDate;
      if (!lastLogin || lastLogin < today) {
        user.stats.loginDates.push(new Date());
        user.stats.loginDays = user.stats.loginDates.length;
      }
      
      user.stats.lastLoginDate = new Date();
      user.stats.lastActiveTime = new Date();
      await user.save();

      res.json({
        _id: user._id,
        name: user.name,
        grade: user.grade,
        username: user.username,
        isAdmin: user.isAdmin,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: '用户名或密码错误' });
    }
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

// 获取当前用户信息
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
};

module.exports = {
  register,
  login,
  getProfile
};
