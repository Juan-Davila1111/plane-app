import React, { useState, useEffect, useMemo } from 'react';
import {
  Autocomplete,
  TextField,
  Box,
  Typography,
} from '@mui/material';
import { useDebounce } from '../hooks/useDebounce';

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface SearchableSelectProps {
  /** react-hook-form value (string) */
  value?: string;
  /** react-hook-form onChange */
  onChange?: (value: string) => void;
  /** react-hook-form onBlur */
  onBlur?: () => void;
  /** Field label */
  label: string;
  /** Async function to fetch options based on query */
  fetchOptions: (query: string) => Promise<SelectOption[]>;
  /** Error message from form state */
  error?: string;
  /** Helper text */
  helperText?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Placeholder text */
  placeholder?: string;
  /** No options text */
  noOptionsText?: string;
  /** Size */
  size?: 'small' | 'medium';
  /** Full width */
  fullWidth?: boolean;
  /** Required */
  required?: boolean;
  /** Callback when selection changes, receives the full option */
  onChangeExtra?: (option: SelectOption | null) => void;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
  value,
  onChange,
  onBlur,
  label,
  fetchOptions,
  error,
  helperText,
  disabled = false,
  placeholder = 'Escribe para buscar...',
  noOptionsText = 'Sin resultados',
  size = 'small',
  fullWidth = true,
  required = false,
  onChangeExtra,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(false);
  const debouncedInput = useDebounce(inputValue, 300);

  // Fetch options whenever the debounced search term changes (skip only when empty)
  useEffect(() => {
    if (!debouncedInput) {
      setOptions([]);
      setLoading(false);
      return;
    }
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const results = await fetchOptions(debouncedInput);
        if (active) setOptions(results);
      } catch (err) {
        console.error('[SearchableSelect] fetch error:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [debouncedInput, fetchOptions]);

  // Compute current selected option from value
  const selectedOption = useMemo(() => {
    if (!value) return null;
    const found = options.find((o) => o.value === value);
    if (found) return found;
    return { value, label: value };
  }, [value, options]);

  return (
    <Autocomplete
      value={selectedOption}
      inputValue={inputValue}
      onInputChange={(_, newInputValue) => {
        setInputValue(newInputValue);
      }}
      onChange={(_, newValue) => {
        onChange?.(newValue?.value || '');
        onChangeExtra?.(newValue);
      }}
      onBlur={onBlur}
      options={options}
      loading={loading}
      disabled={disabled}
      fullWidth={fullWidth}
      size={size}
      noOptionsText={noOptionsText}
      isOptionEqualToValue={(option, val) => option.value === val.value}
      getOptionLabel={(option) => option.label || ''}
      filterOptions={(x) => x}
      renderOption={(props, option) => {
        const { key, ...rest } = props;
        return (
          <Box
            component="li"
            key={key}
            {...rest}
            sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', py: 1 }}
          >
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {option.label}
            </Typography>
            {option.sublabel && (
              <Typography variant="caption" color="text.secondary">
                {option.sublabel}
              </Typography>
            )}
          </Box>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          required={required}
          size={size}
          error={!!error}
          helperText={error || helperText}
        />
      )}
    />
  );
};

export default SearchableSelect;
