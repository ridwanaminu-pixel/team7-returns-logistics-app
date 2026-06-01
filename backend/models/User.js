const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Name is required'], 
    trim: true 
  },
  email: { 
    type: String, 
    required: [true, 'Email is required'], 
    unique: true, 
    lowercase: true, 
    trim: true, 
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'] 
  },
  passwordHash: { 
    type: String, 
    required: [true, 'Password is required'], 
    minlength: 6 
  },
  role: { 
    type: String, 
    enum: ['customer', 'admin', 'warehouse'], 
    default: 'customer', 
    required: true 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// ← No 'next' parameter — async hooks in Mongoose 6+ handle promises automatically
userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash')) return;
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);