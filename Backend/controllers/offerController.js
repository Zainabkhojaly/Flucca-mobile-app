const Offer = require('../models/Offer');
const Trip = require('../models/Trip');

// Create a new offer (Driver only)
async function createOffer(req, res) {
  try {
    if (req.user.role !== 'Driver') return res.status(403).json({ message: 'Only drivers can send offers' });
    const { tripId, price, message } = req.body;
    console.log('Creating offer with data:', { tripId, price, message, userId: req.user.id });
    const offer = new Offer({ trip: tripId, captain: req.user.id, price, message });
    await offer.save();
    console.log('Offer created successfully:', offer);
    res.status(201).json(offer);
  } catch (err) {
    console.error('Error creating offer:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

// Get all offers for a trip
async function getOffersForTrip(req, res) {
  try {
    console.log('Getting offers for tripId:', req.params.tripId);
    
    // First, let's check if the trip exists
    const trip = await Trip.findById(req.params.tripId);
    console.log('Trip found:', trip ? 'Yes' : 'No');
    
    // Get all offers for this trip
    const offers = await Offer.find({ trip: req.params.tripId }).populate('captain', 'name boatType boatId phone');
    console.log('Found offers:', offers.length, offers);
    
    // Also check all offers in the database for debugging
    const allOffers = await Offer.find({}).populate('captain', 'name').populate('trip', 'from to');
    console.log('All offers in database:', allOffers.length);
    allOffers.forEach(offer => {
      console.log(`Offer ${offer._id}: trip=${offer.trip?._id}, captain=${offer.captain?.name}, price=${offer.price}`);
    });
    
    res.json(offers);
  } catch (err) {
    console.error('Error getting offers:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

// Accept an offer
async function acceptOffer(req, res) {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    if (offer.status === 'accepted' || offer.status === 'rejected') {
      return res.status(400).json({ message: 'Offer already finalized' });
    }
    // إذا كان العرض في حالة counter (أي آخر من عدّل السعر هو الراكب): السائق فقط يحق له Accept
    if (offer.status === 'counter') {
      if (req.user.role !== 'Driver' || offer.captain.toString() !== req.user.id.toString()) {
        return res.status(403).json({ message: 'Only the driver can accept the counter offer' });
      }
      offer.status = 'accepted';
      offer.price = offer.counterPrice;
      offer.counterPrice = undefined;
      await offer.save();
      await Offer.updateMany({ trip: offer.trip, _id: { $ne: offer._id } }, { $set: { status: 'rejected' } });
      const trip = await Trip.findById(offer.trip);
      trip.captain = offer.captain;
      trip.accepted = true;
      trip.price = offer.price;
      await trip.save();
      return res.json(offer);
    }
    // إذا كان العرض في حالة pending (أي آخر من عدّل السعر هو السائق): الراكب فقط يحق له Accept
    if (offer.status === 'pending') {
      if (req.user.role !== 'Passenger') {
        return res.status(403).json({ message: 'Only the passenger can accept the offer' });
      }
      offer.status = 'accepted';
      await offer.save();
      await Offer.updateMany({ trip: offer.trip, _id: { $ne: offer._id } }, { $set: { status: 'rejected' } });
      const trip = await Trip.findById(offer.trip);
      trip.captain = offer.captain;
      trip.accepted = true;
      trip.price = offer.price;
      await trip.save();
      return res.json(offer);
    }
    // أي حالة أخرى غير مسموح بها
    return res.status(403).json({ message: 'Invalid offer state for acceptance' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

// Reject an offer
async function rejectOffer(req, res) {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    // لو العرض في حالة counter، الكابتن هو اللي يرفض
    if (offer.status === 'counter') {
      if (req.user.role !== 'Driver' || offer.captain.toString() !== req.user.id.toString()) {
        return res.status(403).json({ message: 'Only the captain can reject the counter offer' });
      }
      offer.status = 'rejected';
      await offer.save();
      return res.json(offer);
    }
    // الحالة العادية: الراكب هو اللي يرفض
    if (offer.status === 'pending') {
      if (req.user.role !== 'Passenger') return res.status(403).json({ message: 'Only passengers can reject offers' });
      offer.status = 'rejected';
      await offer.save();
      return res.json(offer);
    }
    // أي حالة أخرى غير مسموح بها
    return res.status(403).json({ message: 'Invalid offer state for rejection' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

// Counter offer (Passenger)
async function counterOffer(req, res) {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    if (req.user.role !== 'Passenger') return res.status(403).json({ message: 'Only passengers can counter offers' });
    offer.status = 'counter';
    offer.counterPrice = req.body.counterPrice; // Set new counter price
    // (Optional) If you want to clear previous counterPrice, it's already overwritten here
    await offer.save();
    res.json(offer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

// Debug endpoint to list all trips
async function getAllTrips(req, res) {
  try {
    const trips = await Trip.find({}).select('_id from to type status');
    console.log('All trips in database:', trips);
    res.json(trips);
  } catch (err) {
    console.error('Error getting trips:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

module.exports = {
  createOffer,
  getOffersForTrip,
  acceptOffer,
  rejectOffer,
  counterOffer,
  getAllTrips,
}; 