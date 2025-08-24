import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Keyboard } from 'react-native';

type GenericItem = {
  [key: string]: any;
  disabled?: boolean;
};

type Props = {
  data: GenericItem[];
  value: string | string[]; // single or multi-select values
  placeholder?: string;
  searchPlaceholder?: string;
  onChange: (item: GenericItem | GenericItem[]) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  widthPercent?: number;
  disable?: boolean;
  maxHeight?: number;
  showSearch?: boolean;
  isMultiSelect?: boolean;
  labelField?: string;
  valueField?: string;
   // New props for search control
  searchText?: string;
  onSearchTextChange?: (text: string) => void;
};

const DropdownComponentUI: React.FC<Props> = ({
  data,
  value,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  onChange,
  onFocus,
  onBlur,
  showSearch = true,
  widthPercent = 71,
  disable = false,
  maxHeight = responsiveHeight(40),
  isMultiSelect = false,
  labelField = 'categoryName',   // fallback key names
  valueField = 'categoryId',
  searchText,
  onSearchTextChange,
}) => {
   const [internalSearchText, setInternalSearchText] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const dropdownRef = useRef(null);

  // Use external search text if provided, otherwise use internal
  const currentSearchText = searchText !== undefined ? searchText : internalSearchText;

  // Filter data based on search text
  const filteredData = React.useMemo(() => {
    if (!currentSearchText.trim()) {
      return data;
    }
    
    return data.filter(item => 
      item[labelField]?.toLowerCase().includes(currentSearchText.toLowerCase())
    );
  }, [data, currentSearchText, labelField]);
  const isItemSelected = (item: GenericItem) => {
    if (isMultiSelect && Array.isArray(value)) {
      return value.includes(item[valueField]);
    }
    return value === item[valueField];
  };

   const handleFocus = () => {
    setIsDropdownOpen(true);
    setIsSelecting(false);
    onFocus?.();
  };  

  const handleBlur = () => {
  // Just call blur logic, don't mess with dropdown open state.
  onBlur?.();
};


  const handleSearchTextChange = (text: string) => {
    if (onSearchTextChange) {
      onSearchTextChange(text);
    } else {
      setInternalSearchText(text);
    }
  };

//   const handleChange = (item: GenericItem | GenericItem[]) => {
//   const validItems = Array.isArray(item)
//     ? item.filter(i => !i.disabled)
//     : item.disabled
//     ? null
//     : item;
//   if (validItems) {
//     onChange(validItems);

//     // Clear search after selection for single select
//     if (!isMultiSelect) {
//       if (onSearchTextChange) {
//         onSearchTextChange('');
//       } else {
//         setInternalSearchText('');
//       }
//     }

//     Keyboard.dismiss();
//     // Now close dropdown after selection (not on blur)
//     setIsDropdownOpen(false);
//   }
// };



  // Reset search when dropdown closes and no value is selected
  
  const handleChange = (item: GenericItem | GenericItem[]) => {
  const validItems = Array.isArray(item)
    ? item.filter(i => !i.disabled)
    : item.disabled
    ? null
    : item;
  if (validItems) {
    onChange(validItems);

    // Clear search after selection for single select
    if (!isMultiSelect) {
      if (onSearchTextChange) {
        onSearchTextChange('');
      } else {
        setInternalSearchText('');
      }
    }

    Keyboard.dismiss();
    setIsDropdownOpen(false);
  }
};

  
  useEffect(() => {
    if (!isDropdownOpen && !value && !isSelecting) {
      if (onSearchTextChange) {
        onSearchTextChange('');
      } else {
        setInternalSearchText('');
      }
    }
  }, [isDropdownOpen, value, onSearchTextChange, isSelecting]);

  return (
    <Dropdown
      multiple={isMultiSelect}
      style={styles.dropdown}
      containerStyle={[styles.container, { width: `${widthPercent}%` }]}
      placeholderStyle={styles.placeholderText}
      selectedTextStyle={styles.selectedText}
      itemTextStyle={styles.itemText}
      inputSearchStyle={styles.searchInput}
      iconStyle={styles.icon}
      dropdownPosition='bottom'
      data={
        data.length > 0
          ? data
          : [
              {
                [valueField]: 'no-options',
                // [labelField]: 'No options found',
                [labelField]: currentSearchText 
                  ? `No results for "${currentSearchText}"` 
                  : 'No options found',
                disabled: true,
              },
            ]
      }
      maxHeight={maxHeight}
      labelField={labelField}
      valueField={valueField}
      placeholder={placeholder}
      search={showSearch}
      activeColor="#E194D3"
      searchPlaceholder={searchPlaceholder}
      value={value}
      onFocus={handleFocus}
      onBlur={handleBlur}
      // onChange={(item: GenericItem | GenericItem[]) => {
      //   const validItems = Array.isArray(item)
      //     ? item.filter(i => !i.disabled)
      //     : item.disabled
      //     ? null
      //     : item;

      //   if (validItems) onChange(validItems);
      // }}
      onChange={handleChange}
      disable={disable}
       // Control search externally
      searchText={currentSearchText}
      onChangeText={handleSearchTextChange}
      // Prevent keyboard from closing when touching items
      keyboardAvoiding={false}
      renderItem={(item: GenericItem, _selected: boolean) => {
        const selected = isItemSelected(item);
        return (
          <View
            style={[
              styles.itemContainer,
              selected && styles.selectedItem,
            ]}
          >
            <Text
              style={[
                styles.itemText,
                item.disabled
                  ? styles.disabledText
                  : selected
                  ? styles.selectedTextColor
                  : styles.defaultTextColor,
              ]}
            >
              {item[labelField]}
            </Text>
          </View>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  dropdown: {
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    flex: 1,
    borderWidth: 0,
  },
  container: {
    borderRadius: responsiveWidth(2),
    // marginHorizontal: responsiveWidth(0.5),
    marginVertical: responsiveHeight(0.2),
    overflow: 'hidden',
  },
  placeholderText: {
    color: '#888',
    fontSize: responsiveFontSize(1.7),
    paddingVertical: responsiveHeight(0.5),
  },
  selectedText: {
    color: '#000',
    fontSize: responsiveFontSize(1.7),
    paddingVertical: responsiveHeight(0.5),
  },
  itemText: {
    fontSize: responsiveFontSize(1.7),
    paddingVertical: responsiveHeight(0.5),
    paddingLeft: responsiveWidth(2),
  },
  searchInput: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    borderRadius: responsiveWidth(3),
  },
  icon: {
    tintColor: '#6643b5',
  },
  itemContainer: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(3),
    borderRadius: responsiveWidth(2),
  },
  selectedItem: {
    backgroundColor: '#E194D3',
  },
  disabledText: {
    color: '#888',
  },
  selectedTextColor: {
    color: '#fff',
  },
  defaultTextColor: {
    color: '#000',
  },
});

export default DropdownComponentUI;
