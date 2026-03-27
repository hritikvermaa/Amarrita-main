import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar, Clock, Phone, User, GraduationCap } from 'lucide-react';
import { timeSlots, grades } from '../mock';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const DemoBooking = () => {
  const [formData, setFormData] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    grade: '',
    timeSlot: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.studentName || !formData.parentName || !formData.phone || !formData.grade || !formData.timeSlot) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post(`${BACKEND_URL}/api/demo-bookings`, formData);
      
      if (response.data.success) {
        toast.success(response.data.message);
        
        // Reset form
        setFormData({
          studentName: '',
          parentName: '',
          phone: '',
          grade: '',
          timeSlot: ''
        });
      }
    } catch (error) {
      console.error('Error submitting demo booking:', error);
      toast.error('Failed to schedule demo. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="demo-booking" className="py-28 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            Book Your <span className="text-blue-600">Free Demo</span>
          </h2>
          <p className="text-xl sm:text-2xl text-gray-600 leading-relaxed">
            Experience our Super 10 teaching methodology firsthand
          </p>
        </div>

        <Card className="border-2 border-gray-200 shadow-2xl rounded-3xl overflow-hidden">
          <CardHeader className="bg-gradient-to-br from-blue-50 to-blue-100/30 rounded-t-3xl p-10">
            <CardTitle className="text-3xl text-gray-900 flex items-center gap-3">
              <Calendar className="w-8 h-8 text-blue-600" />
              Schedule Your Free Demo Class
            </CardTitle>
            <p className="text-base text-gray-600 mt-3 leading-relaxed">
              No payment required • No obligation • Experience quality education
            </p>
          </CardHeader>
          
          <CardContent className="p-10 sm:p-12">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Student Name */}
              <div className="space-y-3">
                <Label htmlFor="studentName" className="text-gray-900 font-semibold text-base flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  Student Name *
                </Label>
                <Input
                  id="studentName"
                  placeholder="Enter student's full name"
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl h-14 text-base px-5"
                />
              </div>

              {/* Parent Name */}
              <div className="space-y-3">
                <Label htmlFor="parentName" className="text-gray-900 font-semibold text-base flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  Parent Name *
                </Label>
                <Input
                  id="parentName"
                  placeholder="Enter parent's full name"
                  value={formData.parentName}
                  onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                  className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl h-14 text-base px-5"
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-3">
                <Label htmlFor="phone" className="text-gray-900 font-semibold text-base flex items-center gap-2">
                  <Phone className="w-5 h-5 text-blue-600" />
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl h-14 text-base px-5"
                />
              </div>

              {/* Grade Selection */}
              <div className="space-y-3">
                <Label className="text-gray-900 font-semibold text-base flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-600" />
                  Class/Grade *
                </Label>
                <Select value={formData.grade} onValueChange={(value) => setFormData({ ...formData, grade: value })}>
                  <SelectTrigger className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl h-14 text-base">
                    <SelectValue placeholder="Select class/grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {grades.map((grade) => (
                      <SelectItem key={grade} value={grade}>
                        {grade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Time Slot Selection */}
              <div className="space-y-3">
                <Label className="text-gray-900 font-semibold text-base flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  Preferred Time Slot *
                </Label>
                <Select value={formData.timeSlot} onValueChange={(value) => setFormData({ ...formData, timeSlot: value })}>
                  <SelectTrigger className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl h-14 text-base">
                    <SelectValue placeholder="Select preferred time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-7 text-lg font-semibold rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 mt-4 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Scheduling...' : 'Schedule Free Demo'}
              </Button>

              <p className="text-center text-sm text-gray-500 pt-2">
                By submitting this form, you agree to receive communications from Amarita Classes
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default DemoBooking;
