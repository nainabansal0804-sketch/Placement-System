const Offer       = require('../models/Offer');
const Application = require('../models/Application');
const Company     = require('../models/Company');

const getCompany = async (userId) => Company.findOne({ userId });

// POST /api/offers/hr   — issue an offer
const issueOffer = async (req, res) => {
  const company = await getCompany(req.user._id);
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });

  const { applicationId, role, ctc, joiningLocation, joiningDate, expiresAt } = req.body;
  if (!applicationId || !role || !ctc) {
    return res.status(400).json({ success: false, message: 'applicationId, role, and ctc are required.' });
  }

  const app = await Application.findOne({ _id: applicationId, companyId: company._id });
  if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
  if (app.status !== 'selected') {
    return res.status(400).json({ success: false, message: 'Student must be marked as selected before issuing an offer.' });
  }

  // Check no duplicate offer
  const exists = await Offer.findOne({ applicationId });
  if (exists) return res.status(400).json({ success: false, message: 'An offer has already been issued for this application.' });

  const offer = await Offer.create({
    applicationId,
    studentId: app.studentId,
    jobId:     app.jobId,
    companyId: company._id,
    issuedBy:  req.user._id,
    role, ctc, joiningLocation, joiningDate, expiresAt,
  });

  // Update application status
  app.status = 'offered';
  app.timeline.push({ status: 'offered', note: `Offer issued for role: ${role} at ${ctc} LPA.` });
  await app.save();

  res.status(201).json({ success: true, message: 'Offer issued.', offer });
};

// GET /api/offers/hr?jobId=
const getOffers = async (req, res) => {
  const company = await getCompany(req.user._id);
  const filter = { companyId: company._id };
  if (req.query.jobId) filter.jobId = req.query.jobId;

  const offers = await Offer.find(filter)
    .populate('jobId', 'title')
    .populate('studentId')
    .sort({ issuedAt: -1 });

  // Attach student name
  const Student = require('../models/Student');
  const populated = await Promise.all(offers.map(async o => {
    const obj = o.toObject();
    const student = await Student.findById(o.studentId).populate('userId', 'name email');
    obj.studentName  = student?.userId?.name  || '';
    obj.studentEmail = student?.userId?.email || '';
    obj.rollNumber   = student?.rollNumber    || '';
    return obj;
  }));

  res.json({ success: true, offers: populated });
};

module.exports = { issueOffer, getOffers };
