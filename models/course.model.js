import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxLength: [100, 'Cannot exceed more than 100 characters']
  },
  subtitles: {
    type: String,
    trim: true,
    maxLength: [100, 'Cannot exceed more than 100 characters']
  },
  descriptions: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Course category is required'],
    trim: true
  },
  level: {
    type: String,
    enum: {
      values: ['beginer', 'intermideate', 'advanced'],
      message: 'Please select a valid course level'
    },
    default: 'beginer'
  },
  price: {
    type: Number,
    required: [true, 'Course price is required'],
    min: [0, 'Price cannot be negative']
  },
  thumbnail: {
    type: String,
    required: [true, 'Course thumbnail is required']
  },
  enrolledStudents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  totalDuration: {
    type: Number,
    default: 0
  },
  lectures: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lecture'
  }]
}, { timestamps: true });

// Virtual field
courseSchema.virtual('averageRating').get(function () {
  return 0; // Placeholder
});

// Pre-save hook
courseSchema.pre('save', function (next) {
  if (this.lectures) {
    this.totalLectures = this.lectures.length;
  }
  next();
});

// Export model
export const Course = mongoose.model('Course', courseSchema);