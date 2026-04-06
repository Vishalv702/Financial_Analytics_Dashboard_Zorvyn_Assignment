const Transaction = require('../models/Transaction');

// GET /api/dashboard/stats
const getStats = async (req, res) => {
  try {
    const result = await Transaction.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
    ]);

    let revenue = 0, expenses = 0;
    result.forEach(item => {
      if (item._id === 'Revenue') revenue  = item.total;
      if (item._id === 'Expense') expenses = item.total;
    });

    const grossBalance = revenue - expenses;
    const savings      = Math.round(Math.max(grossBalance * 0.1, 0) * 100) / 100;
    const balance      = Math.round((grossBalance - savings) * 100) / 100;

    res.json({ balance, revenue, expenses, savings });
  } catch (err) {
    console.error('getStats error:', err);
    res.status(500).json({ error: 'Failed to calculate stats' });
  }
};

// GET /api/dashboard/monthly-stats
const getMonthlyStats = async (req, res) => {
  try {
    const allTransactions = await Transaction.find({ status: 'Paid' });

    const monthlyData = Array.from({ length: 12 }, (_, i) => ({ month: i, income: 0, expenses: 0 }));

    allTransactions.forEach(tx => {
      const month = new Date(tx.date).getMonth();
      if (tx.category === 'Revenue') monthlyData[month].income   += tx.amount;
      else                           monthlyData[month].expenses += tx.amount;
    });

    res.json(monthlyData);
  } catch (err) {
    console.error('getMonthlyStats error:', err);
    res.status(500).json({ error: 'Failed to fetch monthly stats' });
  }
};

// GET /api/dashboard/recent-transactions
const getRecentTransactions = async (req, res) => {
  try {
    const recent = await Transaction.find()
      .sort({ date: -1 })
      .limit(6)
      .select('user_id user_profile category amount status date note');
    res.json(recent);
  } catch (err) {
    console.error('getRecentTransactions error:', err);
    res.status(500).json({ error: 'Failed to fetch recent transactions' });
  }
};

// GET /api/dashboard/transactions — paginated, filtered, sorted
const getTransactions = async (req, res) => {
  try {
    const {
      category, status, from, to, search,
      sortBy = 'date', order = 'desc', page = '1', limit = '10',
    } = req.query;

    const query = {};
    if (category) query.category = category;
    if (status)   query.status   = status;

    if (search) {
      query.$or = [
        { user_id:  { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { status:   { $regex: search, $options: 'i' } },
        { note:     { $regex: search, $options: 'i' } },
      ];
    }

    if (from || to) {
      query.date = {};
      if (from) query.date.$gte = new Date(from);
      if (to) {
        const toDate = new Date(to);
        toDate.setDate(toDate.getDate() + 1);
        query.date.$lt = toDate;
      }
    }

    const allowedSort = ['date', 'amount', 'category', 'status'];
    const safeSortBy  = allowedSort.includes(sortBy) ? sortBy : 'date';
    const sort        = { [safeSortBy]: order === 'asc' ? 1 : -1 };

    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));

    const [total, data] = await Promise.all([
      Transaction.countDocuments(query),
      Transaction.find(query).sort(sort).skip((pageNum - 1) * limitNum).limit(limitNum),
    ]);

    res.json({ total, page: pageNum, limit: limitNum, data });
  } catch (err) {
    console.error('getTransactions error:', err);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
};

// GET /api/dashboard/insights
const getInsights = async (req, res) => {
  try {
    const now          = new Date();
    const currMonth    = now.getMonth();
    const currYear     = now.getFullYear();
    const prevMonth    = currMonth === 0 ? 11 : currMonth - 1;
    const prevYear     = currMonth === 0 ? currYear - 1 : currYear;

    const [categoryBreakdown, currentMonthData, prevMonthData, topSpender, pendingStats, monthlyAvg] =
      await Promise.all([
        // Category breakdown — expenses only for meaningful insight
        Transaction.aggregate([
          { $match: { status: 'Paid', category: 'Expense' } },
          { $group: { _id: '$user_id', total: { $sum: '$amount' }, count: { $sum: 1 } } },
          { $sort: { total: -1 } },
          { $limit: 9 },
        ]),

        // Current month
        Transaction.aggregate([
          { $match: { status: 'Paid', date: { $gte: new Date(currYear, currMonth, 1), $lt: new Date(currYear, currMonth + 1, 1) } } },
          { $group: { _id: '$category', total: { $sum: '$amount' } } },
        ]),

        // Previous month
        Transaction.aggregate([
          { $match: { status: 'Paid', date: { $gte: new Date(prevYear, prevMonth, 1), $lt: new Date(prevYear, prevMonth + 1, 1) } } },
          { $group: { _id: '$category', total: { $sum: '$amount' } } },
        ]),

        // Top spender (by expense amount)
        Transaction.aggregate([
          { $match: { category: 'Expense', status: 'Paid' } },
          { $group: { _id: '$user_id', total: { $sum: '$amount' } } },
          { $sort: { total: -1 } },
          { $limit: 1 },
        ]),

        // Pending summary
        Transaction.aggregate([
          { $match: { status: 'Pending' } },
          { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        ]),

        // Monthly average income
        Transaction.aggregate([
          { $match: { status: 'Paid', category: 'Revenue' } },
          { $group: { _id: { year: { $year: '$date' }, month: { $month: '$date' } }, total: { $sum: '$amount' } } },
        ]),
      ]);

    const parseMonth = (arr) => {
      const r = { revenue: 0, expenses: 0 };
      arr.forEach(d => { if (d._id === 'Revenue') r.revenue = d.total; else r.expenses = d.total; });
      return r;
    };

    const avgIncome = monthlyAvg.length > 0
      ? monthlyAvg.reduce((s, m) => s + m.total, 0) / monthlyAvg.length
      : 0;

    res.json({
      categoryBreakdown,
      monthlyComparison: {
        current:  { month: currMonth, ...parseMonth(currentMonthData) },
        previous: { month: prevMonth, ...parseMonth(prevMonthData) },
      },
      topSpender:  topSpender[0] || null,
      pendingStats,
      avgMonthlyIncome: Math.round(avgIncome),
    });
  } catch (err) {
    console.error('getInsights error:', err);
    res.status(500).json({ error: 'Failed to fetch insights' });
  }
};

// POST /api/dashboard/transactions — Admin only
const createTransaction = async (req, res) => {
  try {
    const { date, amount, category, status, user_id, user_profile, note } = req.body;
    if (!date || !amount || !category || !status || !user_id)
      return res.status(400).json({ error: 'Missing required fields' });

    const transaction = await Transaction.create({
      date: new Date(date), amount: parseFloat(amount),
      category, status,
      user_id,
      user_profile: user_profile || `https://i.pravatar.cc/150?img=${Math.ceil(Math.random()*70)}`,
      note: note || '',
    });
    res.status(201).json(transaction);
  } catch (err) {
    console.error('createTransaction error:', err);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
};

// PUT /api/dashboard/transactions/:id — Admin only
const updateTransaction = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.date)   updates.date   = new Date(updates.date);
    if (updates.amount) updates.amount = parseFloat(updates.amount);

    const transaction = await Transaction.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!transaction) return res.status(404).json({ error: 'Transaction not found' });
    res.json(transaction);
  } catch (err) {
    console.error('updateTransaction error:', err);
    res.status(500).json({ error: 'Failed to update transaction' });
  }
};

// DELETE /api/dashboard/transactions/:id — Admin only
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) return res.status(404).json({ error: 'Transaction not found' });
    res.json({ msg: 'Transaction deleted successfully' });
  } catch (err) {
    console.error('deleteTransaction error:', err);
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
};

module.exports = {
  getStats, getMonthlyStats, getRecentTransactions,
  getTransactions, getInsights,
  createTransaction, updateTransaction, deleteTransaction,
};
