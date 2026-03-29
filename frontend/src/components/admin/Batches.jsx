import React, { useState, useEffect } from 'react';
import { Users, Plus, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import AdminLayout from './AdminLayout';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Badge } from '../ui/badge';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Batches = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newBatch, setNewBatch] = useState({
    class_number: '',
    batch_number: 1
  });

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/admin/batches`);
      if (response.data.success) {
        setBatches(response.data.batches);
      }
    } catch (error) {
      console.error('Error fetching batches:', error);
      toast.error('Failed to fetch batches');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    
    if (!newBatch.class_number) {
      toast.error('Please enter class number');
      return;
    }

    try {
      const response = await axios.post(`${BACKEND_URL}/api/admin/batches`, {
        class_number: newBatch.class_number,
        batch_number: newBatch.batch_number,
        max_students: 10
      });

      if (response.data.success) {
        toast.success('Batch created successfully');
        setShowCreateDialog(false);
        setNewBatch({ class_number: '', batch_number: 1 });
        fetchBatches();
      }
    } catch (error) {
      console.error('Error creating batch:', error);
      toast.error('Failed to create batch');
    }
  };

  const getStatusBadge = (batch) => {
    const { status, current_count, max_students } = batch;
    
    if (status === 'full') {
      return <Badge className="bg-red-100 text-red-700 border-red-200 font-semibold">Full ({current_count}/{max_students})</Badge>;
    } else if (status === 'almost_full') {
      return <Badge className="bg-orange-100 text-orange-700 border-orange-200 font-semibold">Almost Full ({current_count}/{max_students})</Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-700 border-green-200 font-semibold">Available ({current_count}/{max_students})</Badge>;
    }
  };

  if (loading) {
    return (
      <AdminLayout activePage="batches">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activePage="batches">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Batch Management</h1>
            <p className="text-gray-600 mt-2">Manage Super 10 batches (Maximum 10 students per batch)</p>
          </div>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Batch
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Batches</p>
                <p className="text-2xl font-bold text-gray-900">{batches.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Available</p>
                <p className="text-2xl font-bold text-green-600">
                  {batches.filter((b) => b.status === 'available').length}
                </p>
              </div>
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 font-bold">✓</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Almost Full</p>
                <p className="text-2xl font-bold text-orange-600">
                  {batches.filter((b) => b.status === 'almost_full').length}
                </p>
              </div>
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-orange-600 font-bold">!</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Full</p>
                <p className="text-2xl font-bold text-red-600">
                  {batches.filter((b) => b.status === 'full').length}
                </p>
              </div>
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-red-600 font-bold">✕</span>
              </div>
            </div>
          </div>
        </div>

        {/* Batches Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.length === 0 ? (
            <div className="col-span-full bg-white rounded-lg p-12 text-center shadow-sm border border-gray-200">
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No batches created yet</p>
              <Button
                onClick={() => setShowCreateDialog(true)}
                className="mt-4"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Batch
              </Button>
            </div>
          ) : (
            batches.map((batch) => (
              <div
                key={batch.id}
                className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{batch.batch_name}</h3>
                    <p className="text-sm text-gray-600 mt-1">Class {batch.class_number}</p>
                  </div>
                  {getStatusBadge(batch)}
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Students</span>
                    <span>{batch.current_count} / {batch.max_students}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        batch.status === 'full'
                          ? 'bg-red-500'
                          : batch.status === 'almost_full'
                          ? 'bg-orange-500'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${(batch.current_count / batch.max_students) * 100}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span>{batch.max_students - batch.current_count} spots remaining</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create Batch Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Batch</DialogTitle>
            <DialogDescription>
              Create a new Super 10 batch with maximum 10 students
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateBatch} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Class Number
              </label>
              <Input
                type="text"
                placeholder="e.g., 9, 10, 11, 12"
                value={newBatch.class_number}
                onChange={(e) => setNewBatch({ ...newBatch, class_number: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Batch Number
              </label>
              <Input
                type="number"
                min="1"
                value={newBatch.batch_number}
                onChange={(e) => setNewBatch({ ...newBatch, batch_number: parseInt(e.target.value) })}
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Batch name will be: Morning Batch {newBatch.class_number || 'X'} - {newBatch.batch_number}
              </p>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCreateDialog(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                Create Batch
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Batches;
