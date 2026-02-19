const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentno: { type: String, required: true },
  fullname: { type: String, required: true },
  gradelevel: { type: Number, required: true },
  grades: [
    {
      subject: String,
      q1: { type: Number, default: null },
      q2: { type: Number, default: null },
      q3: { type: Number, default: null },
      q4: { type: Number, default: null }
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Student', StudentSchema);