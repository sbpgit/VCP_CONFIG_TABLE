sap.ui.define([
    "sap/ui/core/mvc/Controller",
    'sap/f/library'
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, fioriLibrary) {
        "use strict";
        var that;

        return Controller.extend("vcpif.vcpconfigtable.controller.View1", {

            onInit: function () {
                that = this;
                that.skip = 0;
                that.oData = [];
                that.layoutModel = that.getOwnerComponent().getModel("layoutModel");

                // that.getOwnerComponent().getRouter().navTo("View2");
                // that.data1, that.data2;


                that.oSecondController = sap.ui.controller("vcpif.vcpconfigtable.controller.View2");
            },


            onSearchFilter: function () {
                let Search_Query = that.byId("SearchField").getValue();
                let List = that.byId("idTable");
                let oBindings = List.getBinding('items')

                let aFilters = [];

                let filter = new sap.ui.model.Filter('SERVICE_DESC', sap.ui.model.FilterOperator.Contains, Search_Query)
                aFilters.push(filter)

                oBindings.filter(aFilters)
            },
            onItem: function (oEvent) {
                
                var oGModel = this.getOwnerComponent().getModel("oGModel");
                var ThridController = sap.ui.controller('vcpif.vcpconfigtable.controller.View3')
                var serviceId = oEvent.getParameter("listItem").getBindingContext("oModel").getObject().SERVICE_ID;
                var serviceDesc = oEvent.getParameters().listItem.getTitle();
                oGModel.setProperty("/serviceId", serviceId);
                oGModel.setProperty("/serviceDesc", serviceDesc);


                that.layoutModel.setProperty("/layout", "TwoColumnsMidExpanded");
                that.oSecondController.defaultDetails();
                that.oSecondController.external_log_binding();
                that.oSecondController.closeParentNode();

            }
        });
    });
