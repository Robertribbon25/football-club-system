const Finance = require('../models/Finance');

exports.getFinances = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, status } = req.query;
    let filter = {};
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const finances = await Finance.find(filter).populate('relatedPlayer', 'name email').populate('recordedBy', 'name').sort({ date: -1 });
    const income = finances.filter(f => f.type === 'Income').reduce((sum, f) => sum + f.amount, 0);
    const expenses = finances.filter(f => f.type === 'Expense').reduce((sum, f) => sum + f.amount, 0);
    res.status(200).json({ success: true, count: finances.length, data: finances, summary: { income, expenses, balance: income - expenses } });
  } catch (error) { next(error); }
};

exports.createFinance = async (req, res, next) => {
  try {
    const record = await Finance.create({ ...req.body, recordedBy: req.user._id });
    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
};

exports.updateFinance = async (req, res, next) => {
  try {
    const record = await Finance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.status(200).json({ success: true, data: record });
  } catch (error) { next(error); }
};

exports.deleteFinance = async (req, res, next) => {
  try {
    await Finance.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Deleted' });
  } catch (error) { next(error); }
};

exports.getFinanceSummary = async (req, res, next) => {
  try {
    const monthlyData = await Finance.aggregate([
      { $group: { _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' }, total: { $sum: '$amount' } } },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 24 }
    ]);
    const categoryData = await Finance.aggregate([
      { $group: { _id: { category: '$category', type: '$type' }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);
    const totals = await Finance.aggregate([
      { $group: { _id: '$type', total: { $sum: '$amount' } } }
    ]);
    const income = totals.find(t => t._id === 'Income')?.total || 0;
    const expenses = totals.find(t => t._id === 'Expense')?.total || 0;
    res.status(200).json({ success: true, data: { monthlyData, categoryData, income, expenses, balance: income - expenses } });
  } catch (error) { next(error); }
};
