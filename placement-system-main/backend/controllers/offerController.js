const Offer   = require('../models/Offer');
const Student = require('../models/Student');
const Application = require('../models/Application');

// GET /api/offers/my
const getMyOffers = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

  const offers = await Offer.find({ studentId: student._id })
    .populate('jobId',     'title jobType ctcMin ctcMax')
    .populate('companyId', 'companyName logoUrl industry headquartersCity')
    .sort({ issuedAt: -1 });

  res.json({ success: true, offers });
};

// PUT /api/offers/:id/accept
const acceptOffer = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

  const offer = await Offer.findOne({ _id: req.params.id, studentId: student._id });
  if (!offer)                     return res.status(404).json({ success: false, message: 'Offer not found.' });
  if (offer.status !== 'pending') return res.status(400).json({ success: false, message: 'This offer is no longer pending.' });
  if (offer.expiresAt && new Date() > offer.expiresAt)
    return res.status(400).json({ success: false, message: 'This offer has expired.' });

  offer.status = 'accepted';
  offer.studentResponse = { decidedAt: new Date() };
  await offer.save();

  student.placementStatus = 'placed';
  student.placedAt = offer.companyId;
  await student.save();

  await Application.findByIdAndUpdate(offer.applicationId, {
    status: 'offered',
    $push: { timeline: { status: 'offered', note: 'Offer accepted by student.' } },
  });

  res.json({ success: true, message: 'Offer accepted. Congratulations!', offer });
};

// PUT /api/offers/:id/reject
const rejectOffer = async (req, res) => {
  const { reason } = req.body;
  const student = await Student.findOne({ userId: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

  const offer = await Offer.findOne({ _id: req.params.id, studentId: student._id });
  if (!offer)                     return res.status(404).json({ success: false, message: 'Offer not found.' });
  if (offer.status !== 'pending') return res.status(400).json({ success: false, message: 'This offer is no longer pending.' });

  offer.status = 'rejected';
  offer.studentResponse = { decidedAt: new Date(), rejectionReason: reason || '' };
  await offer.save();

  res.json({ success: true, message: 'Offer declined.', offer });
};

module.exports = { getMyOffers, acceptOffer, rejectOffer };
