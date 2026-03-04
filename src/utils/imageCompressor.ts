// Image compression utility
export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0 to 1
  mimeType?: 'image/jpeg' | 'image/png' | 'image/webp';
}

const defaultOptions: CompressOptions = {
  maxWidth: 800,
  maxHeight: 800,
  quality: 0.7,
  mimeType: 'image/jpeg'
};

export const compressImage = (
  file: File,
  options: CompressOptions = {}
): Promise<string> => {
  const opts = { ...defaultOptions, ...options };
  
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        
        // Calculate new dimensions maintaining aspect ratio
        if (width > height) {
          if (width > opts.maxWidth!) {
            height = Math.round((height * opts.maxWidth!) / width);
            width = opts.maxWidth!;
          }
        } else {
          if (height > opts.maxHeight!) {
            width = Math.round((width * opts.maxHeight!) / height);
            height = opts.maxHeight!;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }
        
        // Draw image on canvas
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert to base64
        const compressedBase64 = canvas.toDataURL(opts.mimeType, opts.quality);
        resolve(compressedBase64);
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
  });
};

export const compressLogo = (file: File): Promise<string> => {
  return compressImage(file, {
    maxWidth: 200,
    maxHeight: 200,
    quality: 0.8,
    mimeType: 'image/png'
  });
};

export const compressItemImage = (file: File): Promise<string> => {
  return compressImage(file, {
    maxWidth: 600,
    maxHeight: 600,
    quality: 0.75,
    mimeType: 'image/jpeg'
  });
};

// Compress slider image to max 12KB
export const compressSliderImage = async (file: File): Promise<string> => {
  const targetSizeKB = 12;
  let quality = 0.5;
  let maxWidth = 400;
  let result = '';
  
  // Try progressively lower quality until we reach target size
  while (quality >= 0.1) {
    result = await compressImage(file, {
      maxWidth,
      maxHeight: 200,
      quality,
      mimeType: 'image/jpeg'
    });
    
    const sizeKB = getBase64SizeKB(result);
    if (sizeKB <= targetSizeKB) {
      return result;
    }
    
    // Reduce quality and dimensions
    quality -= 0.1;
    maxWidth -= 50;
    if (maxWidth < 150) maxWidth = 150;
  }
  
  return result; // Return best effort
};

export const compressPaymentQR = (file: File): Promise<string> => {
  return compressImage(file, {
    maxWidth: 400,
    maxHeight: 400,
    quality: 0.85,
    mimeType: 'image/png'
  });
};

// Get file size in KB from base64 string
export const getBase64SizeKB = (base64: string): number => {
  const padding = (base64.match(/=+$/) || [''])[0].length;
  const base64Length = base64.length;
  const fileSize = (base64Length * 0.75) - padding;
  return Math.round(fileSize / 1024);
};

// Validate file type
export const isValidImageType = (file: File): boolean => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  return validTypes.includes(file.type);
};

// Validate file size (in MB)
export const isValidFileSize = (file: File, maxSizeMB: number = 5): boolean => {
  const fileSizeMB = file.size / (1024 * 1024);
  return fileSizeMB <= maxSizeMB;
};
