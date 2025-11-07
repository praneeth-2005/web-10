import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import CameraAltIcon from '@mui/icons-material/CameraAlt';

function ImageUpload({ onImageChange, initialImage = null }) {
  const [preview, setPreview] = useState(initialImage);

  const onDrop = useCallback(acceptedFiles => {
    const file = acceptedFiles[0];
    if (file) {
      onImageChange(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png']
    },
    multiple: false
  });

  const removeImage = (e) => {
    e.stopPropagation();
    setPreview(null);
    onImageChange(null);
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`dropzone-container ${isDragActive ? 'active' : ''}`}
      {...getRootProps()}
    >
      <input {...getInputProps()} />
      {preview ? (
        <div className="preview-container">
          <img
            src={preview}
            alt="Preview"
            className="img-fluid rounded"
            style={{ maxHeight: '200px', objectFit: 'cover' }}
          />
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            type="button"
            className="btn btn-sm btn-outline-danger mt-2"
            onClick={removeImage}
          >
            Remove Image
          </motion.button>
        </div>
      ) : (
        <div className="upload-prompt">
          <CameraAltIcon style={{ fontSize: 48, color: '#6c757d' }} />
          <p className="mt-2 text-muted">
            {isDragActive ?
              'Drop the image here' :
              'Drag & drop an image here, or click to select'}
          </p>
          <p className="small text-muted">
            Supported formats: JPEG, PNG
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default ImageUpload;