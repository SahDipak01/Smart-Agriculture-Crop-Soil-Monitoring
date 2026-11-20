const MandiPrice = require('../models/MandiPrice');
const FarmExpense = require('../models/FarmExpense');
const Farm = require('../models/Farm');
const CropCycle = require('../models/CropCycle');
const { EXPENSE_CATEGORIES, PAYMENT_MODES } = require('../models/FarmExpense');

/**
 * @desc    Get APMC Mandi Prices with filtering
 * @route   GET /api/v1/market/prices
 * @access  Public / Private
 */
exports.getMandiPrices = async (req, res, next) => {
  try {
    const { commodity, state, district, search } = req.query;
    const filter = {};

    if (commodity && commodity !== 'ALL') {
      filter.commodity = new RegExp(commodity, 'i');
    }
    if (state && state !== 'ALL') {
      filter.state = new RegExp(state, 'i');
    }
    if (district && district !== 'ALL') {
      filter.district = new RegExp(district, 'i');
    }
    if (search) {
      filter.$or = [
        { commodity: new RegExp(search, 'i') },
        { marketName: new RegExp(search, 'i') },
        { district: new RegExp(search, 'i') },
        { state: new RegExp(search, 'i') }
      ];
    }

    const prices = await MandiPrice.find(filter)
      .sort({ priceDate: -1, commodity: 1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: prices.length,
      data: prices
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get Distinct Mandi Commodities & Locations
 * @route   GET /api/v1/market/meta
 * @access  Public
 */
exports.getMarketMeta = async (req, res, next) => {
  try {
    const commodities = await MandiPrice.distinct('commodity');
    const states = await MandiPrice.distinct('state');
    const districts = await MandiPrice.distinct('district');

    return res.status(200).json({
      success: true,
      data: {
        commodities,
        states,
        districts,
        expenseCategories: EXPENSE_CATEGORIES,
        paymentModes: PAYMENT_MODES
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get Market Comparison & Trends for a Commodity
 * @route   GET /api/v1/market/trends/:commodity
 * @access  Public
 */
exports.getMandiTrends = async (req, res, next) => {
  try {
    const { commodity } = req.params;
    const prices = await MandiPrice.find({
      commodity: new RegExp(commodity, 'i')
    }).sort({ modalPricePerQuintal: -1 });

    if (!prices.length) {
      return res.status(404).json({
        success: false,
        message: `No APMC Mandi data found for commodity: ${commodity}`
      });
    }

    const modalPrices = prices.map(p => p.modalPricePerQuintal);
    const avgModalPrice = Math.round(modalPrices.reduce((a, b) => a + b, 0) / modalPrices.length);
    const maxMandi = prices[0];
    const minMandi = prices[prices.length - 1];

    return res.status(200).json({
      success: true,
      data: {
        commodity,
        averageModalPrice: avgModalPrice,
        highestMarket: {
          marketName: maxMandi.marketName,
          state: maxMandi.state,
          district: maxMandi.district,
          modalPricePerQuintal: maxMandi.modalPricePerQuintal
        },
        lowestMarket: {
          marketName: minMandi.marketName,
          state: minMandi.state,
          district: minMandi.district,
          modalPricePerQuintal: minMandi.modalPricePerQuintal
        },
        spreadInr: maxMandi.modalPricePerQuintal - minMandi.modalPricePerQuintal,
        markets: prices
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get All Expenses for a Farm
 * @route   GET /api/v1/market/expenses/farm/:farmId
 * @access  Private (Farmer)
 */
exports.getFarmExpenses = async (req, res, next) => {
  try {
    const { farmId } = req.params;
    const query = { farm: farmId };

    if (req.user.role === 'FARMER') {
      query.farmer = req.user.id;
    }

    const expenses = await FarmExpense.find(query)
      .sort({ expenseDate: -1 })
      .populate('plot', 'plotName plotIdentifier');

    return res.status(200).json({
      success: true,
      count: expenses.length,
      data: expenses
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Record a Farm Expense
 * @route   POST /api/v1/market/expenses
 * @access  Private (Farmer)
 */
exports.createFarmExpense = async (req, res, next) => {
  try {
    const {
      farmId,
      plotId,
      cropCycleId,
      expenseCategory,
      amountInr,
      expenseDate,
      paymentMode,
      description,
      quantity,
      quantityUnit,
      vendorOrLaborName,
      invoiceReceiptUrl
    } = req.body;

    if (!farmId || !amountInr || !expenseCategory) {
      return res.status(400).json({
        success: false,
        message: 'Farm ID, Expense Category, and Amount in INR are required'
      });
    }

    const farm = await Farm.findById(farmId);
    if (!farm) {
      return res.status(404).json({ success: false, message: 'Farm not found' });
    }

    if (req.user.role === 'FARMER' && farm.farmer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to log expenses for this farm' });
    }

    const expense = await FarmExpense.create({
      farm: farm._id,
      plot: plotId || null,
      cropCycle: cropCycleId || null,
      farmer: req.user.id,
      expenseCategory,
      amountInr: Number(amountInr),
      expenseDate: expenseDate || new Date(),
      paymentMode: paymentMode || 'CASH',
      description: description || '',
      quantity: quantity ? Number(quantity) : null,
      quantityUnit: quantityUnit || '',
      vendorOrLaborName: vendorOrLaborName || '',
      invoiceReceiptUrl: invoiceReceiptUrl || '',
      provenance: '📝 Farmer Reported'
    });

    return res.status(201).json({
      success: true,
      message: 'Expense recorded successfully',
      data: expense
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete a Farm Expense
 * @route   DELETE /api/v1/market/expenses/:id
 * @access  Private (Farmer)
 */
exports.deleteFarmExpense = async (req, res, next) => {
  try {
    const expense = await FarmExpense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense record not found' });
    }

    if (req.user.role === 'FARMER' && expense.farmer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await FarmExpense.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Expense deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get Farm Economic & Break-even Summary
 * @route   GET /api/v1/market/economics/summary/:farmId
 * @access  Private
 */
exports.getFarmEconomicSummary = async (req, res, next) => {
  try {
    const { farmId } = req.params;
    const farm = await Farm.findById(farmId);
    if (!farm) {
      return res.status(404).json({ success: false, message: 'Farm not found' });
    }

    // 1. Fetch all expenses
    const expenses = await FarmExpense.find({ farm: farmId });

    const totalExpenseInr = expenses.reduce((sum, item) => sum + (item.amountInr || 0), 0);

    // Group by category
    const categoryTotals = {};
    for (const exp of expenses) {
      const cat = exp.expenseCategory || 'OTHER';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + exp.amountInr;
    }

    const categoryBreakdown = Object.entries(categoryTotals).map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpenseInr > 0 ? Math.round((amount / totalExpenseInr) * 100) : 0
    }));

    // 2. Fetch active crop cycles on this farm to project gross revenue & break-even
    const activeCycles = await CropCycle.find({
      farm: farmId,
      status: { $in: ['PLANNED', 'SOWN', 'GROWING', 'MATURING'] }
    }).populate('crop');

    let totalProjectedYieldQuintals = 0;
    let totalProjectedRevenueInr = 0;

    for (const cycle of activeCycles) {
      const cropName = cycle.crop?.name || cycle.cropName || 'Wheat';
      const areaAcres = cycle.areaSown || 2.0;

      // ICAR average yield per acre
      const yieldPerAcre = cycle.crop?.averageYieldQuintalsPerAcre?.max || 18;
      const cycleYieldQuintals = areaAcres * yieldPerAcre;
      totalProjectedYieldQuintals += cycleYieldQuintals;

      // Find current mandi modal rate
      const mandi = await MandiPrice.findOne({
        commodity: new RegExp(cropName, 'i')
      }).sort({ priceDate: -1 });

      const pricePerQ = mandi?.modalPricePerQuintal || 2275;
      totalProjectedRevenueInr += cycleYieldQuintals * pricePerQ;
    }

    // If no active cycles, provide benchmark estimate for total farm area
    if (activeCycles.length === 0) {
      const farmAreaAcres = farm.totalArea || 4;
      totalProjectedYieldQuintals = Math.round(farmAreaAcres * 18);
      totalProjectedRevenueInr = Math.round(totalProjectedYieldQuintals * 2380);
    }

    // Break-even cost per quintal: Total Expenses / Expected Quintals
    const breakEvenCostPerQuintal = totalProjectedYieldQuintals > 0
      ? Math.round(totalExpenseInr / totalProjectedYieldQuintals)
      : 0;

    const netProfitInr = totalProjectedRevenueInr - totalExpenseInr;
    const profitMarginPercent = totalProjectedRevenueInr > 0
      ? Math.round((netProfitInr / totalProjectedRevenueInr) * 100)
      : 0;

    return res.status(200).json({
      success: true,
      data: {
        farm: {
          id: farm._id,
          name: farm.name,
          totalArea: farm.totalArea,
          areaUnit: farm.areaUnit
        },
        economics: {
          totalExpenseInr,
          totalProjectedRevenueInr,
          netProfitInr,
          profitMarginPercent,
          totalProjectedYieldQuintals,
          breakEvenCostPerQuintal,
          expenseCount: expenses.length
        },
        categoryBreakdown,
        activeCyclesCount: activeCycles.length
      }
    });
  } catch (err) {
    next(err);
  }
};
