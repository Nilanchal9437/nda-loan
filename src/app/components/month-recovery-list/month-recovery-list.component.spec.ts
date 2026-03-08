import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonthRecoveryListComponent } from './month-recovery-list.component';

describe('MonthRecoveryListComponent', () => {
  let component: MonthRecoveryListComponent;
  let fixture: ComponentFixture<MonthRecoveryListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MonthRecoveryListComponent]
    });
    fixture = TestBed.createComponent(MonthRecoveryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
