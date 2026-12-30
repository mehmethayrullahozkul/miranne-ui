import { useDistricts } from '../hooks/useDistricts';
import { FormField, SelectField } from './FormField';

interface CityDistrictFieldsProps { idPrefix: string; city: string; district: string; cityError?: string; districtError?: string; onChange: (value: { city: string; district: string }) => void }

/** İl değişince ilçe yeniden seçilir. */
export function CityDistrictFields({ idPrefix, city, district, cityError, districtError, onChange }: CityDistrictFieldsProps) {
  const { districts, failed } = useDistricts();
  const cityField = { id: `${idPrefix}-city`, label: 'İl', required: true, autoComplete: 'address-level1', value: city, error: cityError };
  const districtField = { id: `${idPrefix}-district`, label: 'İlçe', required: true, autoComplete: 'address-level2', value: district, error: districtError };
  if (failed) {
    return (
      <>
        <FormField {...cityField} onChange={(event) => onChange({ city: event.target.value, district })} />
        <FormField {...districtField} onChange={(event) => onChange({ city, district: event.target.value })} />
      </>
    );
  }
  return (
    <>
      <SelectField {...cityField} onChange={(event) => onChange({ city: event.target.value, district: '' })}>
        <Options names={Object.keys(districts ?? {})} selected={city} placeholder="İl seçin" />
      </SelectField>
      <SelectField {...districtField} disabled={!city} onChange={(event) => onChange({ city, district: event.target.value })}>
        <Options names={districts?.[city] ?? []} selected={district} placeholder={city ? 'İlçe seçin' : 'Önce il seçin'} />
      </SelectField>
    </>
  );
}

/** Listede olmayan ad (elle yazılmış eski adres ya da henüz inmemiş liste) seçili kalır. */
function Options({ names, selected, placeholder }: { names: string[]; selected: string; placeholder: string }) {
  const unlisted = selected && !names.includes(selected);
  return (
    <>
      <option value="" disabled>{placeholder}</option>
      {unlisted && <option value={selected}>{selected}</option>}
      {names.map((name) => <option key={name} value={name}>{name}</option>)}
    </>
  );
}
