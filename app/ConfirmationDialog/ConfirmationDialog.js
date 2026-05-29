import { AlertCircle } from 'lucide-react-native';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const ConfirmationDialog = ({ 
  visible, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText, 
  cancelText = "Cancel", 
  Icon = AlertCircle, 
  iconColor = "#4FC3F7", // Default icon matches brand blue
  showCancel = true 
}) => {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={dialogStyles.overlay}>
        <View style={dialogStyles.container}>
          <Icon size={44} color={iconColor} />
          <Text style={dialogStyles.title}>{title}</Text>
          <Text style={dialogStyles.message}>{message}</Text>
          
          <View style={dialogStyles.row}>
            {/* Left Button: Only shows if showCancel is true */}
            {showCancel && (
              <TouchableOpacity onPress={onClose} style={dialogStyles.btnCancel}>
                <Text style={dialogStyles.cancelBtnText}>{cancelText}</Text>
              </TouchableOpacity>
            )}

            {/* Right/Single Button: Always uses #4FC3F7 */}
            <TouchableOpacity 
              onPress={onConfirm} 
              style={[
                dialogStyles.btnConfirm, 
                { backgroundColor: '#4FC3F7' }, // Fixed brand color
                !showCancel && { flex: 0, width: '100%' } // Full width if single
              ]}
            >
              <Text style={dialogStyles.confirmBtnText}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmationDialog;

const dialogStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  container: { width: '85%', backgroundColor: 'white', borderRadius: 25, padding: 25, alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', marginVertical: 10, color: '#1A237E' },
  message: { textAlign: 'center', marginBottom: 25, color: '#666', fontSize: 15, lineHeight: 22 },
  row: { flexDirection: 'row', gap: 12, width: '100%' },
  btnCancel: { flex: 1, padding: 14, backgroundColor: '#F5F5F5', borderRadius: 12, alignItems: 'center' },
  btnConfirm: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  cancelBtnText: { color: '#666', fontWeight: '600' },
  confirmBtnText: { color: '#FFF', fontWeight: '700' }
});