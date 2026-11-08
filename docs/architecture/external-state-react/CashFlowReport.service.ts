import {CheckboxFilter} from '../../filters/columns/CheckboxFilter.service';
import {TableFilterService} from '../../filters/TableFilter.service';

import {
    CashFlowCardType,
} from './CashFlowReport.types';

export class CashFlowReportFilter extends TableFilterService {
    typeCheckbox = new CheckboxFilter(this.emitChange, {
        options: [
            {value: CashFlowCardType.SBERBANK, label: 'Сбербанк'},
            {value: CashFlowCardType.THIRD_PARTY_BANK, label: 'Сторонний банк'},
            {value: CashFlowCardType.UNDEFINED, label: 'Не определён'},
        ],
        allValue: [CashFlowCardType.SBERBANK, CashFlowCardType.THIRD_PARTY_BANK, CashFlowCardType.UNDEFINED],
    });


    getDTO(): {
        cardTypes?: CashFlowCardType[];
    } {


        return {
            cardTypes: this.typeCheckbox.getDTO().checkboxes,
        }
    }
}
