import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeptRecoveryListComponent } from './dept-recovery-list.component';

describe('DeptRecoveryListComponent', () => {
  let component: DeptRecoveryListComponent;
  let fixture: ComponentFixture<DeptRecoveryListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DeptRecoveryListComponent]
    });
    fixture = TestBed.createComponent(DeptRecoveryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
