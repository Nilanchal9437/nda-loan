import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmiReceiptComponent } from './emi-receipt.component';

describe('EmiReceiptComponent', () => {
  let component: EmiReceiptComponent;
  let fixture: ComponentFixture<EmiReceiptComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EmiReceiptComponent]
    });
    fixture = TestBed.createComponent(EmiReceiptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
