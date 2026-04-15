const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Resume uploads — PDF only, max 5 MB
const resumeStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder:        'placement_system/resumes',
    resource_type: 'raw',
    allowed_formats: ['pdf'],
    public_id: (req) => `resume_${req.user._id}_${Date.now()}`,
  },
});

// Profile photo / company logo — images only, max 2 MB
const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder:        'placement_system/images',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }],
    public_id: (req) => `img_${req.user._id}_${Date.now()}`,
  },
});

const uploadResume = multer({
  storage: resumeStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    file.mimetype === 'application/pdf'
      ? cb(null, true)
      : cb(new Error('Only PDF files are allowed for resumes.'), false);
  },
});

const uploadImage = multer({
  storage: imageStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    file.mimetype.startsWith('image/')
      ? cb(null, true)
      : cb(new Error('Only image files are allowed.'), false);
  },
});

module.exports = { uploadResume, uploadImage, cloudinary };
