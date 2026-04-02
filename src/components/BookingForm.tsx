import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Service } from '../lib/supabase';

export default function BookingForm() {
  const [formData, setFormData] = useState({
    name: '',
    phone_number: '',
    service_id: '',
    message: '',
  });
  const [services, setServices] = useState<Service[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('name');

      if (error) throw error;
      setServices(data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setIsLoadingServices(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      const selectedService = services.find(s => s.id === formData.service_id);

      const { error } = await supabase
        .from('appointments')
        .insert([
          {
            name: formData.name,
            phone_number: formData.phone_number,
            message: formData.message,
            status: 'Pending',
            service_id: formData.service_id || null,
          },
        ]);

      if (error) throw error;

      const emailData = {
        name: formData.name,
        phone_number: formData.phone_number,
        message: formData.message,
        service_id: formData.service_id,
        service_name: selectedService?.name,
        service_price: selectedService?.price,
      };

      try {
        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-booking-email`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(emailData),
        });

        if (!response.ok) {
          console.error('Email notification failed, but appointment was saved');
        }
      } catch (emailError) {
        console.error('Failed to send email notification:', emailError);
      }

      setSubmitMessage({
        type: 'success',
        text: 'Your appointment request has been submitted successfully! You can check your status using your phone number.',
      });
      setFormData({ name: '', phone_number: '', service_id: '', message: '' });
    } catch (error) {
      setSubmitMessage({
        type: 'error',
        text: 'Failed to submit appointment. Please try again.',
      });
      console.error('Error submitting appointment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="booking-form-container">
      <div className="booking-form-card">
        <h2>Book an Appointment</h2>
        <p className="subtitle">We're here to support you on your journey to better mental health</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter your name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone_number">Phone Number</label>
            <input
              type="tel"
              id="phone_number"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              required
              placeholder="Enter your phone number"
            />
          </div>

          <div className="form-group">
            <label htmlFor="service_id">Select Service</label>
            {isLoadingServices ? (
              <select disabled>
                <option>Loading services...</option>
              </select>
            ) : (
              <select
                id="service_id"
                name="service_id"
                value={formData.service_id}
                onChange={handleChange}
              >
                <option value="">-- Choose a Service --</option>
                {services.map(service => (
                  <option key={service.id} value={service.id}>
                    {service.name} - ${service.price}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              rows={5}
              placeholder="Tell us how we can help you..."
            />
          </div>

          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>

        {submitMessage && (
          <div className={`message ${submitMessage.type}`}>
            {submitMessage.text}
          </div>
        )}
      </div>
    </div>
  );
}
