import React, { useState, Dispatch, SetStateAction } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import RNFS from 'react-native-fs';
import Toast from 'react-native-toast-message';
import DocumentPicker, { DocumentPickerResponse } from 'react-native-document-picker';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface DocumentPickerProps {
  formData: any;
  setFormData: Dispatch<SetStateAction<any>>;
}

const DocumentPickerComponent: React.FC<DocumentPickerProps> = ({
  formData,
  setFormData,
}) => {
  const [pickedDocument, setPickedDocument] = useState<DocumentPickerResponse | null>(null);
  const [imageSelected, setImageSelected] = useState(false);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.images],
      });

      const fileType = result[0].name?.split('.').pop()?.toLowerCase();
      const validTypes = ['jpg', 'jpeg', 'png', 'gif'];
      if (fileType && validTypes.includes(fileType)) {
        const fileContent = await RNFS.readFile(result[0].uri, 'base64');
        setFormData({
          ...formData,
          Logo: `data:${result[0].type};base64,${fileContent}`,
        });
        setPickedDocument(result[0]);
        setImageSelected(true);

        Toast.show({
          text1: 'Logo selected',
          text1Style: { fontSize: 16, color: 'green' },
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });
      } else {
        Toast.show({
          text1: 'Invalid file type',
          text2: 'Please select a JPEG, PNG, or GIF image.',
          type: 'error',
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        console.error(`Error picking document: ${err}`);
      }
    }
  };

  const removeImage = () => {
    setPickedDocument(null);
    setImageSelected(false);
    setFormData({
      ...formData,
      Logo: '',
    });
  };

  return (
    <TouchableOpacity style={styles.container} onPress={pickDocument}>
      {imageSelected && pickedDocument ? (
        <View style={{position: 'relative',}}>
          <Image
            source={{ uri: pickedDocument.uri }}
            style={{
              width: 100,
    height: 100,
    borderRadius: 8,
            }}
            resizeMode="contain"
          />
          <TouchableOpacity style={{
             position: 'absolute',
             top: -8,
             right: -8,
             backgroundColor: 'grey',
             borderRadius: 12,
             padding: 2,
             zIndex: 1,
          }} onPress={removeImage}>
            <Icon name="close" size={20} color="white" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{
          alignItems: 'center',
    justifyContent: 'center',
    // borderWidth: 1,
    // borderColor: '#ccc',
    // borderRadius: 8,
    padding: 20,
    width: 100,
    height: 100,
        }}>
          <Text style={{
             fontSize: 20,
             color: '#aaa',
          }}>+</Text>
          <Text style={{
            marginTop: 4,
            fontSize: 12,
            color: '#888',
          }}>Add Logo</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = {
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EEE6F4',
    height: responsiveHeight(14),
    width: responsiveWidth(75),
    marginBottom: responsiveHeight(1.8),
    marginTop: responsiveHeight(4),
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#ACA5A5',
    borderRadius: responsiveWidth(2),
  },
  placeholder: {
    alignItems: 'center',
  },
  plusIcon: {
    fontSize: responsiveFontSize(4),
    color: '#ACA5A5',
    fontWeight: 'bold',
  },
  placeholderText: {
    color: '#ACA5A5',
    fontWeight: '600',
    fontSize: responsiveFontSize(1.5),
    marginTop: responsiveHeight(0.5),
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(2),
  },
};

export default DocumentPickerComponent;
