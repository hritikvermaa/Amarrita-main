import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar, Clock, Phone, User, GraduationCap } from 'lucide-react';
import { timeSlots, grades } from '../mock';
import { toast } from 'sonner';

const DemoBooking = () => {
  const [formData, setFormData] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    grade: '',
    timeSlot: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.studentName || !formData.parentName || !formData.phone || !formData.grade || !formData.timeSlot) {
      toast.error('Please fill in all fields');
      return;
    }

    // Mock submission
    console.log('Demo booking submitted:', formData);
    toast.success('Demo class scheduled successfully! We will contact you soon.');
    
    // Reset form
    setFormData({
      studentName: '',
      parentName: '',
      phone: '',
      grade: '',
      timeSlot: ''
    });
  };

  return (
    <section id="demo-booking" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Book Your <span className="text-blue-600">Free Demo</span>
          </h2>
          <p className="text-xl text-gray-600">
            Experience our Super 10 teaching methodology firsthand
          </p>
        </div>

        <Card className="border-2 border-gray-200 shadow-xl rounded-2xl">
          <CardHeader className="bg-blue-50 rounded-t-2xl">
            <CardTitle className="text-2xl text-gray-900 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-blue-600" />
              Schedule Your Free Demo Class
            </CardTitle>
            <p className="text-sm text-gray-600 mt-2">
              No payment required • No obligation • Experience quality education
            </p>
          </CardHeader>
          
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Student Name */}
              <div className="space-y-2">
                <Label htmlFor="studentName" className="text-gray-700 font-medium flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" />
                  Student Name *
                </Label>
                <Input
                  id="studentName"
                  placeholder="Enter student's full name"
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  className="border-gray-300 focus:border-blue-500 rounded-lg h-12"
                />
              </div>

              {/* Parent Name */}
              <div className="space-y-2">
                <Label htmlFor="parentName" className="text-gray-700 font-medium flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" />
                  Parent Name *
                </Label>
                <Input
                  id="parentName"
                  placeholder="Enter parent's full name"
                  value={formData.parentName}
                  onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                  className="border-gray-300 focus:border-blue-500 rounded-lg h-12"
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-gray-700 font-medium flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-600" />
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="border-gray-300 focus:border-blue-500 rounded-lg h-12"
                />
              </div>

              {/* Grade Selection */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                  Class/Grade *
                </Label>
                <Select value={formData.grade} onValueChange={(value) => setFormData({ ...formData, grade: value })}>
                  <SelectTrigger className="border-gray-300 focus:border-blue-500 rounded-lg h-12">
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
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  Preferred Time Slot *
                </Label>
                <Select value={formData.timeSlot} onValueChange={(value) => setFormData({ ...formData, timeSlot: value })}>
                  <SelectTrigger className="border-gray-300 focus:border-blue-500 rounded-lg h-12">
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
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Schedule Free Demo
              </Button>

              <p className="text-center text-sm text-gray-500">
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
