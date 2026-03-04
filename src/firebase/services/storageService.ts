// Storage Service - Firebase Storage Operations for Image Uploads
import { 
  ref, 
  uploadBytes, 
  getDownloadURL,
  deleteObject
} from 'firebase/storage';
import { storage } from '../config';

// Upload file and get download URL
export const uploadFile = async (
  file: File, 
  path: string
): Promise<string> => {
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
};

// Upload payment screenshot
export const uploadPaymentScreenshot = async (
  file: File, 
  participationId: string
): Promise<string> => {
  const extension = file.name.split('.').pop() || 'jpg';
  const path = `payment-screenshots/${participationId}.${extension}`;
  return uploadFile(file, path);
};

// Upload item image
export const uploadItemImage = async (
  file: File, 
  itemId: string,
  imageIndex: number
): Promise<string> => {
  const extension = file.name.split('.').pop() || 'jpg';
  const path = `items/${itemId}/${imageIndex}.${extension}`;
  return uploadFile(file, path);
};

// Upload QR code image
export const uploadQRCode = async (
  file: File, 
  paymentMethodId: string
): Promise<string> => {
  const extension = file.name.split('.').pop() || 'png';
  const path = `qr-codes/${paymentMethodId}.${extension}`;
  return uploadFile(file, path);
};

// Upload user avatar
export const uploadUserAvatar = async (
  file: File, 
  userId: string
): Promise<string> => {
  const extension = file.name.split('.').pop() || 'jpg';
  const path = `avatars/${userId}.${extension}`;
  return uploadFile(file, path);
};

// Upload fake winner prize image
export const uploadPrizeImage = async (
  file: File, 
  winnerId: string
): Promise<string> => {
  const extension = file.name.split('.').pop() || 'jpg';
  const path = `prizes/${winnerId}.${extension}`;
  return uploadFile(file, path);
};

// Delete file from storage
export const deleteFile = async (fileUrl: string): Promise<void> => {
  try {
    const storageRef = ref(storage, fileUrl);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Error deleting file:', error);
  }
};

// Convert Base64 to File
export const base64ToFile = (
  base64String: string, 
  fileName: string, 
  mimeType: string = 'image/png'
): File => {
  const byteString = atob(base64String.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  
  const blob = new Blob([ab], { type: mimeType });
  return new File([blob], fileName, { type: mimeType });
};

// Generate unique file name
export const generateFileName = (prefix: string, extension: string = 'jpg'): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}_${random}.${extension}`;
};
