import { AlertCircle } from 'lucide-react-native';
import { createContext, useContext, useState } from 'react';
import { ConfirmationDialog } from '../ConfirmationDialog/ConfirmationDialog'; // Adjust path based on your folder structure

const DialogContext = createContext();

export const DialogProvider = ({ children }) => {
  const [config, setConfig] = useState({
    visible: false,
    title: '',
    message: '',
    confirmText: 'Ok',
    cancelText: 'Cancel',
    iconColor: '#4FC3F7', // Default brand blue
    Icon: AlertCircle,
    onConfirm: () => {},
    showCancel: true,
  });

  /**
   * showDialog Params:
   * @param {string} title - Heading of the alert
   * @param {string} message - Body text
   * @param {string} confirmText - Label for the primary button
   * @param {string} cancelText - Label for the secondary button
   * @param {string} iconColor - Color for the Icon (Buttons stay brand blue)
   * @param {ReactNode} Icon - Lucide icon component reference
   * @param {function} onConfirm - Function to run on primary button click
   * @param {boolean} showCancel - Toggle visibility of the cancel button
   */
  const showDialog = (params) => {
    setConfig({
      visible: true,
      title: params.title || 'Alert',
      message: params.message || '',
      confirmText: params.confirmText || 'Ok',
      cancelText: params.cancelText || 'Cancel',
      iconColor: params.iconColor || '#4FC3F7',
      Icon: params.Icon || AlertCircle,
      onConfirm: params.onConfirm || (() => {}),
      showCancel: params.showCancel !== undefined ? params.showCancel : true,
    });
  };

  const hideDialog = () => setConfig((prev) => ({ ...prev, visible: false }));

  return (
    <DialogContext.Provider value={{ showDialog, hideDialog }}>
      {children}
      <ConfirmationDialog
        visible={config.visible}
        title={config.title}
        message={config.message}
        confirmText={config.confirmText}
        cancelText={config.cancelText}
        iconColor={config.iconColor}
        Icon={config.Icon}
        showCancel={config.showCancel}
        onClose={hideDialog}
        onConfirm={() => {
          config.onConfirm();
          hideDialog();
        }}
      />
    </DialogContext.Provider>
  );
};

export const useDialog = () => useContext(DialogContext);
export default DialogProvider;