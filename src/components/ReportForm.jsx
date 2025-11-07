import { useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../config/axios'; // Adjust the import based on your file structure

function ReportForm({ onSubmit, initialData = null }) {
  const { user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState(initialData || {
    title: '',
    description: '',
    location: '',
    streetName: '',
    landmark: '',
    area: '',
    city: '',
    pincode: '',
    locationDescription: '',
    type: 'hazard',
    status: 'pending',
    userId: user?.id,
    createdAt: new Date().toISOString(),
    image: null,
  });
  
  const [preview, setPreview] = useState(initialData?.image || null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        image: file
      }));
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic form validation
    const requiredFields = ['title', 'description', 'streetName', 'area', 'city', 'pincode'];
    const missingFields = requiredFields.filter(field => !formData[field]?.trim());
    
    if (missingFields.length > 0) {
      alert(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }

    try {
      // Combine location fields
      const location = {
        streetName: formData.streetName,
        landmark: formData.landmark,
        area: formData.area,
        city: formData.city,
        pincode: formData.pincode,
        description: formData.locationDescription
      };

      // Create the full formatted location string
      const locationString = `${formData.streetName}, ${formData.area}, ${formData.city}, ${formData.pincode}${formData.landmark ? ` (Near ${formData.landmark})` : ''}`;

      // Prepare form data for submission
      const dataToSubmit = {
        ...formData,
        location: locationString,
        locationDetails: location,
        userId: user?.id,
        type: 'hazard',
        status: initialData ? initialData.status : 'pending',
        createdAt: initialData ? initialData.createdAt : new Date().toISOString()
      };

      // If there's an image, upload it first
      let imageUrl = null;
      if (formData.image) {
        try {
          const formDataImage = new FormData();
          formDataImage.append('file', formData.image);
          
          // Upload image
          console.log('Uploading image...');
          const imageResponse = await api.post('/api/upload', formDataImage, {
            headers: {
              'Content-Type': 'multipart/form-data',
            }
          });
          
          // Check for successful response
          if (imageResponse?.data?.success && imageResponse?.data?.url) {
            console.log('Image upload successful:', imageResponse.data);
            imageUrl = imageResponse.data.url;
          } else {
            throw new Error(imageResponse?.data?.message || 'Image upload failed');
          }
        } catch (uploadError) {
          console.error('Image upload error:', uploadError);
          const errorMessage = uploadError.response?.data?.message || uploadError.message || 'Error uploading image';
          alert(`Error: ${errorMessage}. Please try again.`);
          return;
        }
      }

      // Submit the report
      console.log('Submitting report with data:', {
        ...dataToSubmit,
        image: imageUrl
      });

      const reportResponse = await api.post('/api/reports', {
        ...dataToSubmit,
        image: imageUrl
      });

      if (reportResponse.data.success) {
        console.log('Report submitted successfully:', reportResponse.data);
        alert('Report submitted successfully!');
        onSubmit();
      } else {
        throw new Error(reportResponse.data.message || 'Failed to submit report');
      }
    } catch (error) {
      console.error('Submission error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error submitting report';
      alert(`Error: ${errorMessage}. Please try again.`);
    }
  };

  return (
    <div className="card">
      <div className="card-body">
        <h3 className="card-title mb-4">
          {initialData ? 'Edit Report' : 'Create New Report'}
        </h3>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="title" className="form-label">Title</label>
            <input
              type="text"
              className="form-control"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">Description</label>
            <textarea
              className="form-control"
              id="description"
              name="description"
              rows="4"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">Location Details</label>
            <div className="row g-3">
              <div className="col-12">
                <input
                  type="text"
                  className="form-control"
                  id="streetName"
                  name="streetName"
                  value={formData.streetName || ''}
                  onChange={handleChange}
                  placeholder="Street Name"
                  required
                />
              </div>
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control"
                  id="landmark"
                  name="landmark"
                  value={formData.landmark || ''}
                  onChange={handleChange}
                  placeholder="Nearest Landmark (Optional)"
                />
              </div>
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control"
                  id="area"
                  name="area"
                  value={formData.area || ''}
                  onChange={handleChange}
                  placeholder="Area/District"
                  required
                />
              </div>
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control"
                  id="city"
                  name="city"
                  value={formData.city || ''}
                  onChange={handleChange}
                  placeholder="City"
                  required
                />
              </div>
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control"
                  id="pincode"
                  name="pincode"
                  value={formData.pincode || ''}
                  onChange={handleChange}
                  placeholder="PIN Code"
                  pattern="[0-9]*"
                  maxLength="6"
                  required
                />
              </div>
              <div className="col-12">
                <textarea
                  className="form-control"
                  id="locationDescription"
                  name="locationDescription"
                  value={formData.locationDescription || ''}
                  onChange={handleChange}
                  placeholder="Additional Location Details (Optional)"
                  rows="2"
                />
              </div>
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="image" className="form-label">
              Upload Image
            </label>
            <input
              type="file"
              className="form-control"
              id="image"
              name="image"
              accept="image/*"
              onChange={handleImageChange}
            />
            {preview && (
              <div className="mt-2">
                <img
                  src={preview}
                  alt="Preview"
                  className="img-thumbnail"
                  style={{ maxHeight: '200px' }}
                />
              </div>
            )}
          </div>

          <div className="d-grid gap-2">
            <button 
              type="submit" 
              className="btn btn-primary btn-lg mt-4"
            >
              {initialData ? 'Update Report' : 'Submit Report'} 
              <i className="bi bi-arrow-right-circle ms-2"></i>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReportForm;